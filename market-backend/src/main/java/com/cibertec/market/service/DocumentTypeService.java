package com.cibertec.market.service;

import com.cibertec.market.dto.DocumentTypeDTO;

import java.util.List;

public interface DocumentTypeService {
    List<DocumentTypeDTO> getAllDocumentTypes();

    DocumentTypeDTO saveDocumentType(DocumentTypeDTO documentTypeDTO);
}