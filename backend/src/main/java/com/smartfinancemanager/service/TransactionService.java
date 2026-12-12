package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.CategorizeRequest;
import com.smartfinancemanager.dto.PagedResponse;
import com.smartfinancemanager.dto.TransactionRequest;
import com.smartfinancemanager.dto.TransactionResponse;
import com.smartfinancemanager.dto.TransactionSummaryResponse;
import com.smartfinancemanager.entity.Transaction;
import com.smartfinancemanager.entity.User;
import com.smartfinancemanager.enums.ExpenseCategory;
import com.smartfinancemanager.enums.TransactionType;
import com.smartfinancemanager.exception.BadRequestException;
import com.smartfinancemanager.exception.ResourceNotFoundException;
import com.smartfinancemanager.exception.UnauthorizedException;
import com.smartfinancemanager.repository.TransactionRepository;
import com.smartfinancemanager.repository.UserRepository;
import com.smartfinancemanager.security.SecurityUtils;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Tuple;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class TransactionService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "title", "amount", "type", "category", "transactionDate", "createdAt", "updatedAt"
    );

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final CategorisationService categorisationService;
    private final FinancialEvaluationService financialEvaluationService;
    private final EntityManager entityManager;

    public TransactionService(
            TransactionRepository transactionRepository,
            UserRepository userRepository,
            CategorisationService categorisationService,
            FinancialEvaluationService financialEvaluationService,
            EntityManager entityManager
    ) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.categorisationService = categorisationService;
        this.financialEvaluationService = financialEvaluationService;
        this.entityManager = entityManager;
    }

    @Transactional
    public TransactionResponse createTransaction(TransactionRequest request) {
        validateAmount(request.amount());
        Long userId = SecurityUtils.requireCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("Authenticated user not found"));

        String resolvedCategory = resolveCategory(request);
        String preservedDescription = normalizeDescription(request.description());

        Transaction transaction = new Transaction(
                user,
                request.title().trim(),
                request.amount(),
                request.type(),
                resolvedCategory,
                request.transactionDate(),
                preservedDescription
        );

        Transaction saved = transactionRepository.saveAndFlush(transaction);
        financialEvaluationService.evaluatePeriod(userId, saved.getTransactionDate());
        return TransactionResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<TransactionResponse> getTransactions(
            String search,
            TransactionType type,
            String category,
            LocalDate startDate,
            LocalDate endDate,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        validateDateRange(startDate, endDate);
        if (page < 0) {
            throw new BadRequestException("page must be zero or greater");
        }
        if (size < 1 || size > 100) {
            throw new BadRequestException("size must be between 1 and 100");
        }
        if (sortBy == null || !ALLOWED_SORT_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Invalid sortBy field: " + sortBy);
        }

        Sort.Direction direction = parseSortDirection(sortDir);
        Long userId = SecurityUtils.requireCurrentUserId();
        Sort sort = Sort.by(direction, sortBy).and(Sort.by(Sort.Direction.DESC, "id"));
        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<Transaction> spec = buildSpecification(userId, search, type, category, startDate, endDate);
        Page<TransactionResponse> resultPage = transactionRepository.findAll(spec, pageable)
                .map(TransactionResponse::from);
        return PagedResponse.from(resultPage);
    }

    @Transactional(readOnly = true)
    public TransactionSummaryResponse getTransactionSummary(
            String search,
            TransactionType type,
            String category,
            LocalDate startDate,
            LocalDate endDate
    ) {
        validateDateRange(startDate, endDate);
        Long userId = SecurityUtils.requireCurrentUserId();

        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Tuple> cq = cb.createTupleQuery();
        Root<Transaction> root = cq.from(Transaction.class);
        Specification<Transaction> spec = buildSpecification(userId, search, type, category, startDate, endDate);
        Predicate predicate = spec.toPredicate(root, cq, cb);

        cq.multiselect(
                root.get("type").alias("type"),
                cb.count(root).alias("count"),
                cb.coalesce(cb.sum(root.get("amount")), BigDecimal.ZERO).alias("total")
        );
        if (predicate != null) {
            cq.where(predicate);
        }
        cq.groupBy(root.get("type"));

        List<Tuple> rows = entityManager.createQuery(cq).getResultList();

        long totalTransactions = 0L;
        BigDecimal totalIncome = zeroAmount();
        BigDecimal totalExpenses = zeroAmount();

        for (Tuple row : rows) {
            TransactionType rowType = row.get("type", TransactionType.class);
            Long count = row.get("count", Long.class);
            BigDecimal sum = row.get("total", BigDecimal.class);
            long rowCount = count != null ? count : 0L;
            BigDecimal rowTotal = sum != null ? sum.setScale(2, RoundingMode.HALF_UP) : zeroAmount();

            totalTransactions += rowCount;
            if (rowType == TransactionType.INCOME) {
                totalIncome = rowTotal;
            } else if (rowType == TransactionType.EXPENSE) {
                totalExpenses = rowTotal;
            }
        }

        BigDecimal netBalance = totalIncome.subtract(totalExpenses).setScale(2, RoundingMode.HALF_UP);
        return new TransactionSummaryResponse(totalTransactions, totalIncome, totalExpenses, netBalance);
    }

    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(Long id) {
        Long userId = SecurityUtils.requireCurrentUserId();
        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        return TransactionResponse.from(transaction);
    }

    @Transactional
    public TransactionResponse updateTransaction(Long id, TransactionRequest request) {
        validateAmount(request.amount());
        Long userId = SecurityUtils.requireCurrentUserId();
        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        LocalDate previousDate = transaction.getTransactionDate();
        transaction.setTitle(request.title().trim());
        transaction.setAmount(request.amount());
        transaction.setType(request.type());
        transaction.setCategory(resolveCategory(request));
        transaction.setTransactionDate(request.transactionDate());
        transaction.setDescription(normalizeDescription(request.description()));

        Transaction updated = transactionRepository.saveAndFlush(transaction);
        financialEvaluationService.evaluatePeriodsForTransactionUpdate(
                userId, previousDate, updated.getTransactionDate()
        );
        return TransactionResponse.from(updated);
    }

    @Transactional
    public void deleteTransaction(Long id) {
        Long userId = SecurityUtils.requireCurrentUserId();
        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        LocalDate transactionDate = transaction.getTransactionDate();
        transactionRepository.delete(transaction);
        transactionRepository.flush();
        financialEvaluationService.evaluatePeriod(userId, transactionDate);
    }

    private Specification<Transaction> buildSpecification(
            Long userId,
            String search,
            TransactionType type,
            String category,
            LocalDate startDate,
            LocalDate endDate
    ) {
        String normalizedCategory = ExpenseCategory.normalizeFilterCategory(category);

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (normalizedCategory != null) {
                predicates.add(cb.equal(cb.lower(root.get("category")), normalizedCategory.toLowerCase(Locale.ROOT)));
            }
            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("transactionDate"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("transactionDate"), endDate));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + escapeLikePattern(search.trim().toLowerCase(Locale.ROOT)) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern, '\\'),
                        cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern, '\\'),
                        cb.like(cb.lower(root.get("category")), pattern, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private void validateDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new BadRequestException("startDate cannot be after endDate");
        }
    }

    private Sort.Direction parseSortDirection(String sortDir) {
        if (sortDir == null || sortDir.isBlank() || "desc".equalsIgnoreCase(sortDir.trim())) {
            return Sort.Direction.DESC;
        }
        if ("asc".equalsIgnoreCase(sortDir.trim())) {
            return Sort.Direction.ASC;
        }
        throw new BadRequestException("Invalid sortDir value: " + sortDir + ". Allowed values: asc, desc");
    }

    private void validateAmount(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Amount must be greater than zero");
        }
    }

    private String normalizeDescription(String description) {
        return description != null ? description.trim() : null;
    }

    private String resolveCategory(TransactionRequest request) {
        if (request.category() != null && !request.category().isBlank()) {
            return ExpenseCategory.normalizeForTransaction(request.category(), request.type());
        }
        if (request.type() == TransactionType.EXPENSE) {
            return categorisationService.categorize(
                    new CategorizeRequest(request.title(), request.description())
            ).suggestedCategory();
        }
        return "Other";
    }

    private static String escapeLikePattern(String input) {
        return input
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }

    private static BigDecimal zeroAmount() {
        return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    }
}
