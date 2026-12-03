
package com.storeops.service;

import com.storeops.entity.Inventory;
import com.storeops.entity.Product;
import com.storeops.entity.Store;
import com.storeops.exception.DuplicateResourceException;
import com.storeops.exception.ResourceNotFoundException;
import com.storeops.repository.InventoryRepository;
import com.storeops.repository.ProductRepository;
import com.storeops.repository.StoreRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final StoreRepository storeRepository;
    private final ProductRepository productRepository;

    public InventoryService(
            InventoryRepository inventoryRepository,
            StoreRepository storeRepository,
            ProductRepository productRepository) {
        this.inventoryRepository = inventoryRepository;
        this.storeRepository = storeRepository;
        this.productRepository = productRepository;
    }

    // Create Inventory
    public Inventory createInventory(
            Long storeId,
            Long productId,
            Inventory inventory) {

        Store store = storeRepository.findById(storeId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Store not found with id: " + storeId
                    ));

        if (!Boolean.TRUE.equals(store.getActive())) {
            throw new IllegalStateException(
                "Cannot add inventory to an inactive store"
            );
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Product not found with id: " + productId
                    ));

        if (inventoryRepository.existsByStoreIdAndProductId(
                storeId, productId)) {
            throw new DuplicateResourceException(
                "Inventory already exists for this store and product"
            );
        }

        inventory.setStore(store);
        inventory.setProduct(product);

        return inventoryRepository.save(inventory);
    }

    // Get All Inventory
    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    // Get Inventory By ID
    public Inventory getInventoryById(Long id) {
        return inventoryRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Inventory not found with id: " + id
                    ));
    }

    // Get Inventory By Store
    public List<Inventory> getInventoryByStore(Long storeId) {

        if (!storeRepository.existsById(storeId)) {
            throw new ResourceNotFoundException(
                "Store not found with id: " + storeId
            );
        }

        return inventoryRepository.findByStoreId(storeId);
    }

    // Get Inventory By Product
    public List<Inventory> getInventoryByProduct(Long productId) {

        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException(
                "Product not found with id: " + productId
            );
        }

        return inventoryRepository.findByProductId(productId);
    }

    // Update Inventory
    public Inventory updateInventory(
            Long id,
            Inventory updatedInventory) {

        Inventory existingInventory = getInventoryById(id);

        existingInventory.setStockQuantity(
            updatedInventory.getStockQuantity()
        );

        existingInventory.setReorderLevel(
            updatedInventory.getReorderLevel()
        );

        inventoryRepository.save(existingInventory);

        return inventoryRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Inventory not found with id: " + id
                    ));
    }
}
