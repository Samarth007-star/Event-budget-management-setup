package com.event.budget.management.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ReimbursementRequest {

    @NotNull
    private Long expenseId;

    @NotNull
    @Positive
    private BigDecimal amount;

    private String notes;
}
