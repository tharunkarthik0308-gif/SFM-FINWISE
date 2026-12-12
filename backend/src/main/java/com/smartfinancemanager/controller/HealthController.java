package com.smartfinancemanager.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    public HealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        String dbProduct = jdbcTemplate.queryForObject("SELECT current_database()", String.class);
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "database", dbProduct != null ? dbProduct : "unknown",
                "dbCheck", result != null && result == 1 ? "OK" : "FAILED",
                "timestamp", Instant.now()
        ));
    }
}
