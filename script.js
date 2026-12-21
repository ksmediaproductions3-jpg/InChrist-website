const BLOG_URL = "https://inchristsudhakar.blogspot.com";

// Fetch Blogger content
function fetchBloggerFeed(label, callback, maxResults = 1) {
    const script = document.createElement("script");
    const callbackName = "bloggerCallback_" + Math.random().toString(36).slice(2);

    window[callbackName] = function (data) {
        callback(data.feed?.entry || []);
        delete window[callbackName];
        script.remove();
    };

    const feedPath = label
        ? `/feeds/posts/default/-/${encodeURIComponent(label)}`
        : `/feeds/posts/default`;

    script.src =
        `${BLOG_URL}${feedPath}` +
        `?alt=json-in-script&max-results=${maxResults}&callback=${callbackName}`;

    script.onerror = function () {
        delete window[callbackName];
        script.remove();
        callback([]);
    };

    document.body.appendChild(script);
}

// Safely display Blogger article HTML
function cleanArticleHTML(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    doc.querySelectorAll("script, object, embed, form").forEach(el => el.remove());

    doc.querySelectorAll("img").forEach(img => {
        const imageURL =
            img.getAttribute("data-src") ||
            img.getAttribute("data-original") ||
            img.getAttribute("data-lazy-src") ||
            img.getAttribute("src");

        if (imageURL) {
            img.setAttribute(
                "src",
                imageURL.startsWith("//") ? "https:" + imageURL : imageURL
            );
        }

        img.removeAttribute("srcset");
        img.removeAttribute("loading");
        img.loading = "eager";
        img.style.display = "block";
    });

    doc.querySelectorAll("*").forEach(el => {
        [...el.attributes].forEach(attr => {
            if (
                attr.name.toLowerCase().startsWith("on") ||
                ((attr.name === "href" || attr.name === "src") &&
                 /^\s*javascript:/i.test(attr.value))
            ) {
                el.removeAttribute(attr.name);
            }
        });
    });

    return doc.body.innerHTML;
}

// Open article inside InChrist
function openArticle(title, content) {
    const modal = document.getElementById("article-modal");
    const container = document.getElementById("article-content");

    const heading = document.createElement("h1");
    heading.textContent = title;

    const body = document.createElement("div");
    body.className = "full-article";
    body.innerHTML = cleanArticleHTML(content);

    container.replaceChildren(heading, body);
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
}

// Close article
document.getElementById("close-article").addEventListener("click", () => {
    document.getElementById("article-modal").classList.remove("active");
    document.body.style.overflow = "";
});

// Close when clicking outside the article
document.getElementById("article-modal").addEventListener("click", event => {
    if (event.target.id === "article-modal") {
        event.currentTarget.classList.remove("active");
        document.body.style.overflow = "";
    }
});

// Daily content
function displayDaily(label, elementId, fallback) {
    const element = document.getElementById(elementId);

    fetchBloggerFeed(label, posts => {
        if (!posts.length) {
            element.textContent = fallback;
            return;
        }

        const post = posts[0];
        const content = post.content?.$t || post.summary?.$t || "";

        const paragraph = document.createElement("p");
        paragraph.textContent = new DOMParser()
            .parseFromString(content, "text/html")
            .body.textContent.trim();

        element.replaceChildren(paragraph);
    });
}

// Load latest articles
function loadArticles() {
    const container = document.getElementById("articles");

    fetchBloggerFeed("", posts => {
        if (!posts.length) {
            container.textContent = "No articles found yet.";
            return;
        }

        container.replaceChildren();

        posts.forEach(post => {
            const title = post.title?.$t || "Untitled";
            const content = post.content?.$t || post.summary?.$t || "";

            const card = document.createElement("div");
            card.className = "article-card";

            const heading = document.createElement("h3");
            heading.textContent = title;

            const description = document.createElement("p");
            description.textContent =
                new DOMParser()
                    .parseFromString(content, "text/html")
                    .body.textContent.trim()
                    .slice(0, 160) + "...";

            const button = document.createElement("button");
            button.className = "article-read-button";
            button.textContent = "Read Article →";

            button.addEventListener("click", () => {
                openArticle(title, content);
            });

            card.append(heading, description, button);
            container.appendChild(card);
        });
    }, 6);
}

// Start website content
displayDaily("Daily Verse", "verse", "Your daily Bible verse will appear here.");
displayDaily("Daily Prayer", "prayer", "Your daily prayer will appear here.");
displayDaily("Daily Encouragement", "encouragement", "Your daily encouragement will appear here.");

loadArticles();
