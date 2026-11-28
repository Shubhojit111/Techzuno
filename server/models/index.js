const userModel = require("./userModel");
const blogModel = require("./blogsModel");
const categoryModel = require("./blogsCategoryModel");
const tagModel = require("./blogsTagModel");

// One userModel -> Many Blogs
userModel.hasMany(blogModel, { foreignKey: "userId" });
blogModel.belongsTo(userModel, { foreignKey: "userId" });

// Many-to-Many Blogs ↔ Categories
blogModel.belongsToMany(categoryModel, { through: "blogcategories", foreignKey: "blogId", otherKey: "categoryId" });
categoryModel.belongsToMany(blogModel, { through: "blogcategories", foreignKey: "categoryId", otherKey: "blogId" });

// Many-to-Many Blogs ↔ Tags
blogModel.belongsToMany(tagModel, { through: "blogtags", foreignKey: "blogId", otherKey: "tagId" });
tagModel.belongsToMany(blogModel, { through: "blogtags", foreignKey: "tagId", otherKey: "blogId" });

module.exports = {
  userModel,
  blogModel,
  categoryModel,
  tagModel,
};
