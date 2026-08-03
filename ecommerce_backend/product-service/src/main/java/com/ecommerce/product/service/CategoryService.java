package com.ecommerce.product.service;

import com.ecommerce.product.dto.CategoryRequest;
import com.ecommerce.product.dto.CategoryResponse;
import com.ecommerce.product.entity.Category;
import com.ecommerce.product.mapper.CategoryMapper;
import com.ecommerce.product.repository.CategoryRepository;
import com.ecommerce.common.exception.BusinessException;
import com.ecommerce.common.exception.DuplicateResourceException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Category service for managing product categories.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Transactional
    @Caching(
            put = {
                    @CachePut(value = "categories", key = "#result.id")
            },
            evict = {
                    @CacheEvict(value = "categoryList", allEntries = true)
            }
    )
    public CategoryResponse createCategory(CategoryRequest request) {
        log.info("Creating category: {}", request.getName());
        if (categoryRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Category already exists: " + request.getName());
        }
        Category category = categoryMapper.toEntity(request);
        category.setActive(true);
        category = categoryRepository.save(category);
        log.info("Category created with id: {}", category.getId());
        return categoryMapper.toResponse(category);
    }

    @Transactional(readOnly = true)
    @Cacheable("categoryList")
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll()
                .stream()
                .map(categoryMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "categories",
            key = "#id"
    )
    public CategoryResponse getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Category not found with id: " + id, 404));
        return categoryMapper.toResponse(category);
    }

    @Transactional
    @Caching(
            put = {
                    @CachePut(value = "categories", key = "#result.id")
            },
            evict = {
                    @CacheEvict(value = "categoryList", allEntries = true),
                    @CacheEvict(value = "productsByCategory", allEntries = true)
            }
    )
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Category not found with id: " + id, 404));

        if (!category.getName().equals(request.getName())
                && categoryRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Category name already in use: " + request.getName());
        }

        categoryMapper.updateCategoryFromRequest(request, category);
        category = categoryRepository.save(category);
        return categoryMapper.toResponse(category);
    }

    @Transactional
    @Caching(
            evict = {
                    @CacheEvict(value = "categories", key = "#id"),
                    @CacheEvict(value = "categoryList", allEntries = true),
                    @CacheEvict(value = "productsByCategory", allEntries = true)
            }
    )
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Category not found with id: " + id, 404));
        category.setActive(false);
        categoryRepository.save(category);
        log.info("Category deactivated: {}", id);
    }
}
