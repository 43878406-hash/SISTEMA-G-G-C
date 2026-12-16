package com.cibertec.market.repository;

import com.cibertec.market.enums.DocumentTypeEnum;
import com.cibertec.market.model.DocumentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DocumentTypeRepository extends JpaRepository<DocumentType, Long> {
    boolean existsByType(DocumentTypeEnum type);

    Optional<DocumentType> findByType(DocumentTypeEnum type);
}