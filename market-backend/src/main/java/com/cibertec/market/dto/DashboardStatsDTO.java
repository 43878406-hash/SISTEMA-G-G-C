package com.cibertec.market.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {
    private BigDecimal totalCollected;
    private BigDecimal pendingDebt;
    private BigDecimal totalBalance;
    private long totalStalls;
    private long stallsUpToDate;
    private long stallsDelinquent;
}