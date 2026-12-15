package com.cibertec.market.repository;

import com.cibertec.market.model.Debt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface DebtRepository extends JpaRepository<Debt, Long> {
    List<Debt> findByStallIdOrderByYearDescMonthDesc(Long stallId);

    List<Debt> findByStallIdAndPaidFalseOrderByYearDescMonthDesc(Long stallId);

    boolean existsByStallIdAndChargeIdAndYearAndMonth(Long stallId, Long chargeId, Integer year, Integer month);

    boolean existsByChargeId(Long chargeId);

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Debt d WHERE d.paid = false")
    BigDecimal sumPendingAmount();

    @Query("SELECT COUNT(DISTINCT d.stall.id) FROM Debt d WHERE d.paid = false")
    long countStallsWithPendingDebt();
}