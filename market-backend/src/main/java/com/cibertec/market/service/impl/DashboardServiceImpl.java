package com.cibertec.market.service.impl;

import com.cibertec.market.dto.DashboardStatsDTO;
import com.cibertec.market.repository.AccountRepository;
import com.cibertec.market.repository.DebtRepository;
import com.cibertec.market.repository.PaymentRepository;
import com.cibertec.market.repository.StallRepository;
import com.cibertec.market.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final PaymentRepository paymentRepository;
    private final DebtRepository debtRepository;
    private final AccountRepository accountRepository;
    private final StallRepository stallRepository;

    @Override
    public DashboardStatsDTO getStats() {
        long totalStalls = stallRepository.count();
        long delinquent = debtRepository.countStallsWithPendingDebt();
        long upToDate = Math.max(totalStalls - delinquent, 0);

        return DashboardStatsDTO.builder()
                .totalCollected(paymentRepository.sumTotalCollected())
                .pendingDebt(debtRepository.sumPendingAmount())
                .totalBalance(accountRepository.sumTotalBalance())
                .totalStalls(totalStalls)
                .stallsDelinquent(delinquent)
                .stallsUpToDate(upToDate)
                .build();
    }
}