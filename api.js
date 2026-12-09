
const axios = require("axios");

async function getPosts() {
    try {
        const response = await axios.get(
            "https://jsonplaceholder.typicode.com/posts/1"
        );

        console.log("API Response:");
        console.log(response.data);

    } catch (error) {
        console.log("Error:", error.message);
    }
}

getPosts();
