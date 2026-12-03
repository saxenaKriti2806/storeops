
package com.storeops.service;

import com.storeops.entity.Product;
import com.storeops.repository.ProductRepository;
import org.springframework.stereotype.Service;
import com.storeops.exception.ResourceNotFoundException;
import com.storeops.exception.DuplicateResourceException;
import java.util.List;
import java.util.Optional;


@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Product createProduct(Product product) {

    if (productRepository.existsBySku(product.getSku())) {
        throw new DuplicateResourceException(
            "Product with SKU " + product.getSku() + " already exists"
        );
    }

    return productRepository.save(product);
}

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public Product updateProduct(Long id, Product updatedProduct) {
        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() ->
    new ResourceNotFoundException("Product not found with id: " + id));

        existingProduct.setName(updatedProduct.getName());
        existingProduct.setDescription(updatedProduct.getDescription());
        existingProduct.setSku(updatedProduct.getSku());
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setQuantity(updatedProduct.getQuantity());

        return productRepository.save(existingProduct);
    }

    public void deleteProduct(Long id) {
         Product product = productRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException("Product not found with id: " + id)
            );

    productRepository.delete(product);
    }
}
