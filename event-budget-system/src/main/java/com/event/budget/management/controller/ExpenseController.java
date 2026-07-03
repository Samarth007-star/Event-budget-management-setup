package com.event.budget.management.controller;

import com.event.budget.management.dto.ApiResponse;
import com.event.budget.management.dto.request.ExpenseRequest;
import com.event.budget.management.dto.response.ExpenseResponse;
import com.event.budget.management.entity.enums.ApprovalStatus;
import com.event.budget.management.service.ExpenseService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;
    private final ObjectMapper objectMapper;

    /**
     * Plain JSON expense request (no receipt). Use this if you don't have a file to upload.
     */
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','COORDINATOR')")
    public ResponseEntity<ApiResponse<ExpenseResponse>> createJson(@Valid @RequestBody ExpenseRequest req,
                                                                   Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok("Expense submitted",
                expenseService.createExpense(req, null, auth)));
    }

    /**
     * Multipart expense request with optional receipt file.
     * Form fields:
     *   - data (JSON string of ExpenseRequest)
     *   - receipt (file, optional)
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','COORDINATOR')")
    public ResponseEntity<ApiResponse<ExpenseResponse>> createMultipart(
            @RequestPart("data") String dataJson,
            @RequestPart(value = "receipt", required = false) MultipartFile receipt,
            Authentication auth) throws Exception {

        ExpenseRequest req = objectMapper.readValue(dataJson, ExpenseRequest.class);
        return ResponseEntity.ok(ApiResponse.ok("Expense submitted",
                expenseService.createExpense(req, receipt, auth)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> list(@RequestParam(required = false) ApprovalStatus status) {
        List<ExpenseResponse> data = (status == null) ? expenseService.listAll() : expenseService.listByStatus(status);
        return ResponseEntity.ok(ApiResponse.ok("Expenses", data));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> listByEvent(@PathVariable Long eventId) {
        return ResponseEntity.ok(ApiResponse.ok("Expenses", expenseService.listByEvent(eventId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ExpenseResponse>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Expense", expenseService.getExpense(id)));
    }
}
