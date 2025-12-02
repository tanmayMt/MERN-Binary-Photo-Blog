# 📸 MERN Photo Blog (Binary MongoDB Storage)

A full-stack MERN application that allows users to post blogs with images. Unlike traditional methods that store images in a server folder (like `/uploads`), this project stores images **directly inside the MongoDB database** as Binary data (Buffers).

## 💡 The Concept: Storing Images as Binary

In this project, we do not use the file system to store images. instead, we use the **Buffer** data type in MongoDB.

### How it works:
1.  **Frontend:** Selects a file and sends it via `FormData`.
2.  **Backend:** Uses `express-formidable` to intercept the file.
3.  **Processing:** The server reads the file using `fs.readFileSync` to convert it into binary data.
4.  **Database:** The binary data and the Content-Type (e.g., `image/png`) are saved directly into the MongoDB document.
5.  **Retrieval:** To display the image, we create a specific route (`/post-photo/:id`) that acts as an image URL, serving the binary data back to the browser with the correct headers.

## 🚀 Tech Stack

*   **Frontend:** React.js, Axios
*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB (Mongoose)
*   **Middleware:** `express-formidable` (For parsing form data and files)

---

## 📂 Project Structure

## 🧩 Understanding `express-formidable`

In this project, we use `express-formidable`. In simple terms, it acts as a **translator** for your Node.js server.

By default, Express (using `express.json()`) understands JSON text perfectly. But when you try to upload a file (like an image), the data is sent in a format called `multipart/form-data`. Express **cannot** read this format on its own—it sees the data as gibberish or empty.

`express-formidable` sits in the middle, takes that complex form data, and organizes it into two neat piles for you:
1.  **Text Data** (Title, Description, Name) → `req.fields`
2.  **Files** (Images, PDFs, Videos) → `req.files`

### Key Differences in Code

**Without** `express-formidable`, your code looks like this (and fails with files):
```javascript
app.post('/api', (req, res) => {
  console.log(req.body); // undefined or empty {}
  console.log(req.file); // undefined
});


## 📄 PDF & Image Support

This project has been updated to support both **Images (JPG, PNG)** and **PDF Documents**.

### How it handles different files:
1.  **Validation:** The backend checks the MIME type (`image/jpeg`, `image/png`, `application/pdf`) before saving.
2.  **Data Fetching:** The `/getPosts` route now returns the `contentType` (e.g., 'application/pdf') so the frontend knows what to render, while still keeping the heavy binary data hidden until requested.
3.  **Rendering:**
    *   **Images:** Rendered using standard `<img src="..." />` tags.
    *   **PDFs:** Rendered using `<iframe src="..." />` to embed the document viewer.

### Updated Code Snippets

#### Backend: Validation & Query
We updated the query to exclude only the *binary data* (`-photo.data`), preserving the `contentType`.

```javascript
// 1. Backend Validation
const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
if (photo && !allowedTypes.includes(photo.type)) {
  return res.status(500).send({ error: "Only images and PDFs are allowed" });
}

// 2. Efficient Querying
// We use "-photo.data" to keep the contentType available for the frontend
const posts = await PostModel.find({})
  .select("-photo.data") 
  .sort({ createdAt: -1 });







I need to refactor my existing MERN Stack project's image upload functionality. 

Currently, my project uses a library (like Multer) to store images in a local directory/filesystem. 
I want to change this to store the images directly in MongoDB as Binary Data (Buffer), using 'express-formidable' and 'fs'.

Here is the specific behavior I need:

1.  **Backend Dependencies**: Replace my current upload middleware with `express-formidable`.
2.  **Database Model**: Update my Mongoose Schema to store the photo as an object: `{ data: Buffer, contentType: String }`.
3.  **Create/Update Logic**: In the controller, read the file using `fs.readFileSync` and store it in the database.
4.  **Retrieval Logic**: Create a specific route (e.g., `/api/v1/product/photo/:id`) that serves the raw binary image data with the correct Content-Type header.
5.  **Optimization**: Update the "Get All" route to exclude the heavy photo data (`.select("-photo")`) so the app remains fast.
6.  **Frontend**: Update my React component to:
    *   Send data using `FormData`.
    *   Display the image using the new API endpoint (`src="/api/.../photo/:id"`) instead of a static file path.

---

Here is my current code. Please refactor it to match the requirements above.

**1. My Current Mongoose Model file:**
[PASTE YOUR MODEL CODE HERE]

**2. My Current Controller/Route file:**
[PASTE YOUR CONTROLLER/ROUTE CODE HERE]

**3. My Current Frontend Component (React):**
[PASTE YOUR REACT COMPONENT CODE HERE]