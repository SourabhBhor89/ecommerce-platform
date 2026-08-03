package com.ecommerce.product.service;

import com.ecommerce.product.dto.ProductRequest;
import com.ecommerce.product.dto.ProductResponse;
import com.ecommerce.product.entity.Category;
import com.ecommerce.product.entity.Product;
import com.ecommerce.product.mapper.ProductMapper;
import com.ecommerce.product.repository.CategoryRepository;
import com.ecommerce.product.repository.ProductRepository;
import com.ecommerce.common.exception.BusinessException;
import com.ecommerce.common.exception.DuplicateResourceException;
import com.ecommerce.common.exception.ProductNotFoundException;
import com.ecommerce.common.response.PagedResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Product service handling CRUD, search, filtering, and pagination.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    @Transactional
    @Caching(
            put = {
                    @CachePut(value = "products", key = "#result.id")
            },
            evict = {
                    @CacheEvict(value = "productList", allEntries = true),
                    @CacheEvict(value = "productsByCategory", allEntries = true),
                    @CacheEvict(value = "productSearch", allEntries = true)
            }
    )
    public ProductResponse createProduct(ProductRequest request) {
        log.info("Creating product: {}", request.getName());

        if (request.getSku() != null && productRepository.existsBySku(request.getSku())) {
            throw new DuplicateResourceException("SKU already exists: " + request.getSku());
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new BusinessException(
                        "Category not found with id: " + request.getCategoryId(), 404));

        Product product = productMapper.toEntity(request);
        product.setCategory(category);
        product.setActive(true);
        product = productRepository.save(product);
        log.info("Product created with id: {}", product.getId());
        return productMapper.toResponse(product);
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "products",
            key = "#id"
    )
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
        return productMapper.toResponse(product);
    }

    @Transactional(readOnly = true)
//    @Cacheable(
//            value = "productList",
//            key = "#page + '_' + #size + '_' + #sortBy + '_' + #direction"
//    )
    public PagedResponse<ProductResponse> getAllProducts(int page, int size, String sortBy, String direction) {
        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Product> productPage = productRepository.findByActive(true, pageable);
        return buildPagedResponse(productPage);
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "productSearch",
            key = "#keyword + '_' + #categoryId + '_' + #minPrice + '_' + #maxPrice + '_' + #page + '_' + #size + '_' + #sortBy + '_' + #direction"
    )
    public PagedResponse<ProductResponse> searchProducts(
            String keyword, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice,
            int page, int size, String sortBy, String direction) {
        log.debug("Searching products: keyword={}, category={}", keyword, categoryId);

        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Product> productPage = productRepository.searchProducts(
                keyword, categoryId, minPrice, maxPrice, pageable);
        return buildPagedResponse(productPage);
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "productsByCategory",
            key = "#categoryId + '_' + #page + '_' + #size"
    )
    public PagedResponse<ProductResponse> getProductsByCategory(Long categoryId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Product> productPage = productRepository.findByCategoryId(categoryId, pageable);
        return buildPagedResponse(productPage);
    }

    @Transactional
    @Caching(
            put = {
                    @CachePut(value = "products", key = "#result.id")
            },
            evict = {
                    @CacheEvict(value = "productList", allEntries = true),
                    @CacheEvict(value = "productsByCategory", allEntries = true),
                    @CacheEvict(value = "productSearch", allEntries = true)
            }
    )
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        log.info("Updating product id: {}", id);
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new BusinessException(
                        "Category not found with id: " + request.getCategoryId(), 404));

        productMapper.updateProductFromRequest(request, product);
        product.setCategory(category);
        product = productRepository.save(product);
        log.info("Product updated: {}", id);
        return productMapper.toResponse(product);
    }

    @Transactional
    @Caching(
            evict = {
                    @CacheEvict(value = "products", key = "#id"),
                    @CacheEvict(value = "productList", allEntries = true),
                    @CacheEvict(value = "productsByCategory", allEntries = true),
                    @CacheEvict(value = "productSearch", allEntries = true)
            }
    )
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
        product.setActive(false);
        productRepository.save(product);
        log.info("Product deactivated: {}", id);
    }

    private PagedResponse<ProductResponse> buildPagedResponse(Page<Product> page) {
        List<ProductResponse> content = page.getContent()
                .stream()
                .map(productMapper::toResponse)
                .toList();

        return PagedResponse.of(content, page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isLast());
    }
}
