
package com.storeops.repository;

import com.storeops.entity.Inventory;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {

    @EntityGraph(attributePaths = {"store", "product"})
    Optional<Inventory> findByStoreIdAndProductId(Long storeId, Long productId);

    @EntityGraph(attributePaths = {"store", "product"})
    List<Inventory> findByStoreId(Long storeId);

    @EntityGraph(attributePaths = {"store", "product"})
    List<Inventory> findByProductId(Long productId);

    @EntityGraph(attributePaths = {"store", "product"})
    List<Inventory> findAll();

    @EntityGraph(attributePaths = {"store", "product"})
    Optional<Inventory> findById(Long id);

    boolean existsByStoreIdAndProductId(Long storeId, Long productId);
}
