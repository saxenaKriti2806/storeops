
package com.storeops.controller;

import com.storeops.entity.Inventory;
import com.storeops.service.InventoryService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    // Create Inventory
    @PostMapping("/stores/{storeId}/products/{productId}")
    public ResponseEntity<Inventory> createInventory(
            @PathVariable Long storeId,
            @PathVariable Long productId,
            @Valid @RequestBody Inventory inventory) {

        return ResponseEntity.ok(
            inventoryService.createInventory(storeId, productId, inventory)
        );
    }

    // Get All Inventory
    @GetMapping
    public ResponseEntity<List<Inventory>> getAllInventory() {
        return ResponseEntity.ok(inventoryService.getAllInventory());
    }

    // Get Inventory By ID
    @GetMapping("/{id}")
    public ResponseEntity<Inventory> getInventoryById(
            @PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.getInventoryById(id));
    }

    // Get Inventory By Store
    @GetMapping("/stores/{storeId}")
    public ResponseEntity<List<Inventory>> getInventoryByStore(
            @PathVariable Long storeId) {
        return ResponseEntity.ok(
            inventoryService.getInventoryByStore(storeId)
        );
    }

    // Get Inventory By Product
    @GetMapping("/products/{productId}")
    public ResponseEntity<List<Inventory>> getInventoryByProduct(
            @PathVariable Long productId) {
        return ResponseEntity.ok(
            inventoryService.getInventoryByProduct(productId)
        );
    }

    // Update Inventory
    @PutMapping("/{id}")
    public ResponseEntity<Inventory> updateInventory(
            @PathVariable Long id,
            @Valid @RequestBody Inventory inventory) {

        return ResponseEntity.ok(
            inventoryService.updateInventory(id, inventory)
        );
    }
}
