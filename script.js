const BLOG_URL = "https://inchristsudhakar.blogspot.com";

function fetchBloggerFeed(label, callback) {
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

function fetchBloggerFeed(label, callback, maxResults = 1) {
    const element = document.getElementById(elementId);

    fetchBloggerFeed("", function (posts) {
        if (!posts.length) {
            element.textContent = fallback;
            return;
        }

        const post = posts[0];
        const title = post.title?.$t || "";
        const content = post.content?.$t || post.summary?.$t || "";
        const link = post.link?.find(item => item.rel === "alternate")?.href;

        const text = new DOMParser()
            .parseFromString(content, "text/html")
            .body.textContent.trim();

        const paragraph = document.createElement("p");
        paragraph.textContent = text.slice(0, 400);

        element.replaceChildren(paragraph);

        if (link) {
            const anchor = document.createElement("a");
            anchor.href = link;
            anchor.target = "_blank";
            anchor.rel = "noopener noreferrer";
            anchor.textContent = "Read more ↗";
            element.appendChild(anchor);
        }
    });
}

function loadArticles() {
    const container = document.getElementById("articles");

    fetchBloggerFeed("Teachings", function (posts) {
        if (!posts.length) {
            container.textContent = "No articles found yet.";
            return;
        }

        container.replaceChildren();

        posts.forEach(post => {
            const title = post.title?.$t || "Untitled";
            const content = post.content?.$t || post.summary?.$t || "";
            const link = post.link?.find(item => item.rel === "alternate")?.href;

            const summary = new DOMParser()
                .parseFromString(content, "text/html")
                .body.textContent.trim();

            const card = document.createElement("div");
            card.className = "article-card";

            const heading = document.createElement("h3");
            heading.textContent = title;

            const description = document.createElement("p");
            description.textContent = summary.slice(0, 160) + "...";

            card.append(heading, description);

            if (link) {
                const anchor = document.createElement("a");
                anchor.href = link;
                anchor.target = "_blank";
                anchor.rel = "noopener noreferrer";
                anchor.textContent = "Read Article ↗";
                card.appendChild(anchor);
            }

            container.appendChild(card);
        });
        }, 6);
}

displayDaily("Daily Verse", "verse", "Your daily Bible verse will appear here.");
displayDaily("Daily Prayer", "prayer", "Your daily prayer will appear here.");
displayDaily("Daily Encouragement", "encouragement", "Your daily encouragement will appear here.");

loadArticles();
