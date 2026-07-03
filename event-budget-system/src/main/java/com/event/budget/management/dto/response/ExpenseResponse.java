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
public class ExpenseResponse {
    private Long id;
    private String title;
    private String description;
    private BigDecimal amount;
    private String receiptPath;
    private ApprovalStatus status;
    private String approvalLevel;
    private Long eventId;
    private String eventName;
    private Long categoryId;
    private String categoryName;
    private String requestedByUsername;
    private LocalDateTime createdAt;
}
