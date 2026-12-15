package com.cibertec.market.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TransferResponseDTO {
    private Long id;
    private Long stallId;
    private String stallName;
    private String ownerName;
    private BigDecimal amount;
    private LocalDate date;
    private String ownerDni;
}
