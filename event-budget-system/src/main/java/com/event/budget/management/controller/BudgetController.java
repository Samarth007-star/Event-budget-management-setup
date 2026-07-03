package com.event.budget.management.controller;

import com.event.budget.management.dto.ApiResponse;
import com.event.budget.management.dto.response.BudgetSummaryResponse;
import com.event.budget.management.service.BudgetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping("/event/{eventId}")
    public ResponseEntity<ApiResponse<BudgetSummaryResponse>> summary(@PathVariable Long eventId) {
        return ResponseEntity.ok(ApiResponse.ok("Budget summary",
                budgetService.getEventBudgetSummary(eventId)));
    }
}
