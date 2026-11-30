const userModel = require("./userModel");
const blogModel = require("./blogsModel");
const categoryModel = require("./blogsCategoryModel");
const tagModel = require("./blogsTagModel");

// One userModel -> Many Blogs
userModel.hasMany(blogModel, { foreignKey: "userId", as: "Blogs" });
blogModel.belongsTo(userModel, { foreignKey: "userId", as: "User" });

// Many-to-Many Blogs ↔ Categories
blogModel.belongsToMany(categoryModel, { through: "blogcategories", foreignKey: "blogId", otherKey: "categoryId", as: "Categories" });
categoryModel.belongsToMany(blogModel, { through: "blogcategories", foreignKey: "categoryId", otherKey: "blogId", as: "Blogs" });

// Many-to-Many Blogs ↔ Tags
blogModel.belongsToMany(tagModel, { through: "blogtags", foreignKey: "blogId", otherKey: "tagId", as: "Tags" });
tagModel.belongsToMany(blogModel, { through: "blogtags", foreignKey: "tagId", otherKey: "blogId", as: "Blogs" });

module.exports = {
  userModel,
  blogModel,
  categoryModel,
  tagModel,
};
