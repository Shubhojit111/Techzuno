const { blogModel, categoryModel, tagModel, userModel } = require("./models");
const { sequelize } = require("./config/db");
const { blogInclude } = require("./utils/blogHelpers");

async function checkBlogs() {
  try {
    await sequelize.authenticate();
    const blogs = await blogModel.findAll({
      include: blogInclude,
      limit: 1,
    });
    if (blogs.length > 0) {
        console.log("Full Blog Structure:", JSON.stringify(blogs[0], null, 2));
    } else {
        console.log("No blogs found");
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await sequelize.close();
  }
}
checkBlogs();
