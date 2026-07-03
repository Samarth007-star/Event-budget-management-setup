package com.event.budget.management.repository;

import com.event.budget.management.entity.Expense;
import com.event.budget.management.entity.enums.ApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByEventId(Long eventId);
    List<Expense> findByStatus(ApprovalStatus status);
    List<Expense> findByRequestedById(Long userId);
}
