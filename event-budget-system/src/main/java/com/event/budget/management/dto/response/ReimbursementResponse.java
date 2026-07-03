package com.event.budget.management.dto.response;

import com.event.budget.management.entity.enums.ApprovalStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReimbursementResponse {
    private Long id;
    private Long expenseId;
    private String requestedByUsername;
    private BigDecimal amount;
    private ApprovalStatus status;
    private String notes;
    private LocalDateTime requestedAt;
    private LocalDateTime processedAt;
}
