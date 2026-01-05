const express = require("express");
const app = express();
app.use(express.json());
const {open} = require("sqlite");
const sqlite3 = require('sqlite3');

const path = require('path');
const dbPath = path.join(__dirname, 'goodreads.db');

let db = null;

const intailizeDBAndServer = async (request, response) => {
    try{
        db = await open ({
            filename: dbPath,
            driver: sqlite3.Database,
        });
        app.listen(3000, () => {
            console.log("Server Running at http://localhost:3000/books/");
        })
    } catch (e) {
        console.log(`DB Server : ${e.message}`);
        process.exit(1);
    }
}
intailizeDBAndServer();

//GET BOOKS API
app.get("/books/", async (request, response) => {
    const getBooksQuery = `SELECT * FROM book ORDER BY book_id ; `;
    const booksQuery = await db.all(getBooksQuery);
    response.send(booksQuery)
});

//GET BOOKS API
app.get("/books/:bookId", async (request, response) => {
    const { bookId } = request.params;
    const getBookQuery = `SELECT * FROM BOOK WHERE book_id = ${bookId};`;
    const bookQuery = await db.get(getBookQuery);
    response.send(bookQuery);
});

//ADD BOOK API
app.post("/books/", async (request, response) => {
    const bookDetails = request.body;
    const {title, authorId, rating, ratingCount, reviewCount, description, pages, dateOfPublication, editionLanguage, price, onlineStores } = bookDetails;
    const addBooksQuery = `INSERT INTO 
                            book (title, author_id, rating, rating_count, review_count, description, pages, date_of_publication, edition_language, price, online_stores)
                         VALUES 
                         (
                            '${title}',
                            '${authorId}',
                            '${rating}',
                            '${ratingCount}',
                            '${reviewCount}',
                            '${description}',
                            '${pages}',
                            '${dateOfPublication}',
                            '${editionLanguage}',
                            '${price}',
                            '${onlineStores}'
                         ) ;`;
    const dbResponse = await db.run(addBooksQuery);
    const bookId = dbResponse.lastID;
    response.send({bookId: bookId});
});

//UPDATE BOOK API
app.put("/books/:bookId", async (request, response) => {
    const {bookId} = request.params;
    const bookDetails = request.body;
    const {title, authorId, rating, ratingCount, reviewCount, description, pages, dateOfPublication, editionLanguage, price, onlineStores} = bookDetails;
    const updateBookQuery = `UPDATE 
                                book
                            SET 
                                title = '${title}',
                                author_id = '${authorId}',
                                rating = '${rating}',
                                rating_count = '${ratingCount}',
                                review_count = '${reviewCount}',
                                description = '${description}',
                                pages = '${pages}',
                                date_of_publication = '${dateOfPublication}',
                                edition_language = '${editionLanguage}',
                                price = '${price}',
                                online_stores = '${onlineStores}'
                            WHERE book_id = '${bookId}';`;
    await db.run(updateBookQuery);
    response.send("Book Updated Successfully");
});

//DELETE BOOK API
app.delete("/books/:bookId", async (request, response ) => {
    const {bookId} = request.params;
    const deleteBookQuery = `DELETE FROM book WHERE book_id = ${bookId};`;
    await db.run(deleteBookQuery);
    response.send("Deleted Book Successfully");
});

//GET AUTHOR BOOKS API
app.get("/authors/:authorId/books/", async(request, response) => {
    const {authorId} = request.params;
    const getAuthorBooksQuery = `SELECT * FROM book WHERE author_id = '${authorId}';`;
    const authorBook = await db.all(getAuthorBooksQuery);
    response.send(authorBook);
});

//