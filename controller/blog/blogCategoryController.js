import { asyncHandler } from "../../utils/ErrorResponse/asyncHandler.js";
import ApiError from "../../utils/ErrorResponse/ApiError.js";
import { paginate } from "../../utils/ErrorResponse/Pagination.js";
import BlogCategory from "../../models/blog/blogCategory.js";
import { ApiResponse } from "../../utils/ErrorResponse/ApiResponse.js";
import { uploadFileToCloudinary } from "../../utils/Cloudinary.js";

// Create a new Blog Category
export const createBlogCategory = asyncHandler(async (req, res, next) => {
  const { blogCategoryName } = req.body;

  // Create category with the name
  const blogCategory = await BlogCategory.create({ blogCategoryName });

  if (!blogCategory) {
    return next(new ApiError("Failed to create the Blog Category", 400));
  }

  return res
    .status(200)
    .json(
      new ApiResponse("Created the Blog Category successfully", blogCategory)
    );
});

// Get all Blog Categories
export const getBlogCategories = asyncHandler(async (req, res, next) => {
  if (req.query?.pagination) {
    //undefined when no pagination sent
    const page = parseInt(req.query.page || "1");
    const limit = parseInt(req.query.limit || "5");
    const { data: blogCategories, pagination } = await paginate(
      BlogCategory,
      page,
      limit
    );

    if (!blogCategories || blogCategories.length === 0) {
      return next(new ApiError("No blog categories found", 404));
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          "Blog categories retrieved successfully",
          blogCategories,
          pagination
        )
      );
  }

  // Retrieve all categories for dropdown or non-paginated requests
  const allCategories = await BlogCategory.find();
  if (!allCategories || allCategories.length === 0) {
    return next(new ApiError("No blog categories found", 404));
  }
  return res
    .status(200)
    .json(
      new ApiResponse(
        "All Blog categories retrieved successfully",
        allCategories
      )
    );
});

// Get a single Blog Category by ID
export const getBlogCategoryById = asyncHandler(async (req, res, next) => {
  const blogCategory = await BlogCategory.findById(req.params.id); // Fetch all fields

  if (!blogCategory) {
    return next(new ApiError("Blog Category not found", 404));
  }

  return res
    .status(200)
    .json(
      new ApiResponse("Blog Category retrieved successfully", blogCategory)
    );
});

// Update a Blog Category
export const updateBlogCategoryById = asyncHandler(async (req, res, next) => {
  const { blogCategoryName } = req.body;

  const blogCategory = await BlogCategory.findByIdAndUpdate(
    req.params.id,
    { blogCategoryName },
    {
      new: true, // Return the updated document
      runValidators: true, // Ensure validation rules are applied
    }
  );

  if (!blogCategory) {
    return next(new ApiError("Failed to update the Blog Category", 400));
  }

  return res
    .status(200)
    .json(new ApiResponse("Blog Category updated successfully", blogCategory));
});

// Delete a Blog Category
export const deleteBlogCategoryById = asyncHandler(async (req, res, next) => {
  const blogCategory = await BlogCategory.findByIdAndDelete(req.params.id);

  if (!blogCategory) {
    return next(new ApiError("Blog Category not found", 404));
  }

  return res
    .status(200)
    .json(new ApiResponse("Blog Category deleted successfully"));
});

// Upload image directly from Jodit Editor to Cloudinary
export const uploadJoditImage = asyncHandler(async (req, res, next) => {
  // Supports both single file and array depending on what multer/Jodit passes
  const file = req.file || (req.files && req.files[0]);

  if (!file) {
    return next(new ApiError("No image file provided for Jodit upload", 400));
  }

  // Upload to Cloudinary under the "Blogs/Jodit" folder
  const uploadResult = await uploadFileToCloudinary(file, "Blogs/Jodit");

  if (!uploadResult?.secure_url) {
    return next(new ApiError("Failed to upload Jodit image to Cloudinary", 500));
  }

  // Matches what frontend isSuccess & process expects:
  // resp.success === true and resp.data.url / resp.data.public_id
  return res.status(200).json(
    new ApiResponse("Image uploaded successfully", {
      url: uploadResult.secure_url,
      public_id: uploadResult.public_id,
    })
  );
});