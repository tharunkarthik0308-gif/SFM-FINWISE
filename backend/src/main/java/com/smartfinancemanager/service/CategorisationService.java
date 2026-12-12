package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.CategorizeRequest;
import com.smartfinancemanager.dto.CategorizeResponse;
import com.smartfinancemanager.enums.ExpenseCategory;
import com.smartfinancemanager.exception.BadRequestException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class CategorisationService {

    private record KeywordRule(ExpenseCategory category, String keyword, Pattern pattern, int weight, boolean weakSignal) {
    }

    private static final List<KeywordRule> RULES = buildRules();

    public CategorizeResponse categorize(CategorizeRequest request) {
        if (request == null || request.resolvedInput().isBlank()) {
            throw new BadRequestException("Either title or note is required for categorisation");
        }

        String text = request.resolvedInput();
        String originalNote = request.originalText();

        Map<ExpenseCategory, Integer> scores = new EnumMap<>(ExpenseCategory.class);
        Map<ExpenseCategory, List<String>> matchedKeywords = new EnumMap<>(ExpenseCategory.class);
        Map<ExpenseCategory, Boolean> hasStrongMatch = new EnumMap<>(ExpenseCategory.class);

        for (KeywordRule rule : RULES) {
            if (rule.pattern().matcher(text).find()) {
                scores.merge(rule.category(), rule.weight(), Integer::sum);
                matchedKeywords.computeIfAbsent(rule.category(), k -> new ArrayList<>()).add(rule.keyword());
                if (!rule.weakSignal()) {
                    hasStrongMatch.put(rule.category(), true);
                }
            }
        }

        if (scores.isEmpty()) {
            return new CategorizeResponse(
                    ExpenseCategory.OTHER.getDisplayName(),
                    new BigDecimal("0.25"),
                    "LOW",
                    true,
                    "No specific category keywords matched; defaulted to Other for user confirmation.",
                    originalNote
            );
        }

        int maxScore = scores.values().stream().mapToInt(Integer::intValue).max().orElse(0);
        List<ExpenseCategory> topCategories = scores.entrySet().stream()
                .filter(e -> e.getValue() == maxScore)
                .map(Map.Entry::getKey)
                .toList();

        if (topCategories.size() > 1) {
            String tiedNames = String.join(", ", topCategories.stream().map(ExpenseCategory::getDisplayName).toList());
            return new CategorizeResponse(
                    ExpenseCategory.OTHER.getDisplayName(),
                    new BigDecimal("0.40"),
                    "LOW",
                    true,
                    "Ambiguous note matched multiple categories equally (" + tiedNames + "); user confirmation required.",
                    originalNote
            );
        }

        ExpenseCategory winner = topCategories.getFirst();
        List<String> keywords = matchedKeywords.get(winner);
        boolean strong = Boolean.TRUE.equals(hasStrongMatch.get(winner));

        if (!strong) {
            return new CategorizeResponse(
                    winner.getDisplayName(),
                    new BigDecimal("0.45"),
                    "LOW",
                    true,
                    "Only weak keyword(s) " + keywords + " matched for " + winner.getDisplayName()
                            + "; please confirm category.",
                    originalNote
            );
        }

        BigDecimal confidence;
        if (maxScore >= 4 || keywords.size() >= 2) {
            confidence = new BigDecimal("0.95");
        } else if (maxScore >= 2) {
            confidence = new BigDecimal("0.88");
        } else {
            confidence = new BigDecimal("0.85");
        }

        String explanation = "Matched keyword(s) " + keywords + " -> " + winner.getDisplayName();
        return new CategorizeResponse(
                winner.getDisplayName(),
                confidence,
                "HIGH",
                false,
                explanation,
                originalNote
        );
    }

    private static List<KeywordRule> buildRules() {
        List<KeywordRule> rules = new ArrayList<>();

        // Food & Dining
        addStrong(rules, ExpenseCategory.FOOD_AND_DINING, 2,
                "pizza", "burger", "coffee", "tea", "lunch", "dinner", "breakfast",
                "grocery", "groceries", "supermarket", "restaurant", "cafe", "bakery",
                "swiggy", "zomato", "biryani", "canteen", "dining", "vegetables", "fruits", "milk");
        addStrong(rules, ExpenseCategory.FOOD_AND_DINING, 1, "food", "meal", "snack", "eat");

        // Transport
        addStrong(rules, ExpenseCategory.TRANSPORT, 3, "bus ticket", "train ticket", "flight ticket", "metro ticket");
        addStrong(rules, ExpenseCategory.TRANSPORT, 2,
                "bus", "train", "metro", "cab", "taxi", "uber", "ola", "rapido",
                "auto", "rickshaw", "fuel", "petrol", "diesel", "flight", "parking", "toll", "commute");

        // Shopping
        addStrong(rules, ExpenseCategory.SHOPPING, 2,
                "headphones", "earphones", "laptop", "mobile", "phone", "charger",
                "clothes", "shirt", "shoes", "jeans", "dress", "jacket", "watch",
                "bag", "amazon", "flipkart", "myntra", "mall", "electronics", "furniture", "shopping");
        addWeak(rules, ExpenseCategory.SHOPPING, "order", "purchase", "store", "gift");

        // Education
        addStrong(rules, ExpenseCategory.EDUCATION, 2,
                "college", "school", "university", "tuition", "books", "book", "textbook",
                "notebook", "stationery", "course", "udemy", "coursera", "exam", "coaching", "library");
        addWeak(rules, ExpenseCategory.EDUCATION, "fee", "fees", "class", "study");

        // Bills & Utilities
        addStrong(rules, ExpenseCategory.BILLS_AND_UTILITIES, 3,
                "electricity bill", "water bill", "internet bill", "phone bill", "gas bill", "mobile recharge");
        addStrong(rules, ExpenseCategory.BILLS_AND_UTILITIES, 2,
                "electricity", "electric", "water", "wifi", "broadband", "internet",
                "rent", "recharge", "postpaid", "prepaid", "lpg", "utility", "utilities", "maintenance");
        addWeak(rules, ExpenseCategory.BILLS_AND_UTILITIES, "bill", "emi", "insurance", "tax");

        // Entertainment
        addStrong(rules, ExpenseCategory.ENTERTAINMENT, 3, "movie ticket", "concert ticket");
        addStrong(rules, ExpenseCategory.ENTERTAINMENT, 2,
                "movie", "movies", "cinema", "theatre", "theater", "pvr", "inox",
                "concert", "netflix", "spotify", "hotstar", "youtube", "gaming", "game", "steam", "entertainment");
        addWeak(rules, ExpenseCategory.ENTERTAINMENT, "subscription", "show", "party");

        // Health
        addStrong(rules, ExpenseCategory.HEALTH, 2,
                "medical", "medicine", "medicines", "tablets", "tablet", "pill", "pills",
                "pharmacy", "chemist", "doctor", "hospital", "clinic", "checkup",
                "dental", "dentist", "vitamin", "first aid", "therapy", "lab test");
        addWeak(rules, ExpenseCategory.HEALTH, "health", "gym", "fitness");

        return List.copyOf(rules);
    }

    private static void addStrong(List<KeywordRule> rules, ExpenseCategory category, int weight, String... keywords) {
        for (String kw : keywords) {
            rules.add(new KeywordRule(category, kw, compileKeywordPattern(kw), weight, false));
        }
    }

    private static void addWeak(List<KeywordRule> rules, ExpenseCategory category, String... keywords) {
        for (String kw : keywords) {
            rules.add(new KeywordRule(category, kw, compileKeywordPattern(kw), 1, true));
        }
    }

    private static Pattern compileKeywordPattern(String keyword) {
        return Pattern.compile("\\b" + Pattern.quote(keyword) + "\\b", Pattern.CASE_INSENSITIVE);
    }
}
