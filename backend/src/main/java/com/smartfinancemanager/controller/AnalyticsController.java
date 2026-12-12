package com.smartfinancemanager.controller;

import com.smartfinancemanager.dto.AnalyticsOverviewResponse;
import com.smartfinancemanager.dto.CashFlowAnalyticsResponse;
import com.smartfinancemanager.dto.CategoryAnalyticsResponse;
import com.smartfinancemanager.dto.MonthlyTrendItem;
import com.smartfinancemanager.service.AnalyticsService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public ResponseEntity<AnalyticsOverviewResponse> getOverview(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year
    ) {
        return ResponseEntity.ok(analyticsService.getOverview(startDate, endDate, month, year));
    }

    @GetMapping("/monthly")
    public ResponseEntity<List<MonthlyTrendItem>> getMonthlyTrends(
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "6") int months,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        return ResponseEntity.ok(analyticsService.getMonthlyTrends(year, months, startDate, endDate));
    }

    @GetMapping("/categories")
    public ResponseEntity<CategoryAnalyticsResponse> getCategories(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year
    ) {
        return ResponseEntity.ok(analyticsService.getCategories(startDate, endDate, month, year));
    }

    @GetMapping("/cashflow")
    public ResponseEntity<CashFlowAnalyticsResponse> getCashFlow(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "6") int months
    ) {
        return ResponseEntity.ok(analyticsService.getCashFlow(startDate, endDate, month, year, months));
    }
}
