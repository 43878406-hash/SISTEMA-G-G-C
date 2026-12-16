package com.cibertec.market.dto;

import com.cibertec.market.enums.DocumentTypeEnum;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentTypeDTO {
    private Long id;

    @NotNull(message = "Tipo de documento no puede ser nulo")
    private DocumentTypeEnum type;

    private String description;
}