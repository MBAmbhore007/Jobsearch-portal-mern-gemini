

  document.getElementById("jobForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    const question = document.getElementById("question").value;
    const responseDiv = document.getElementById("response");
    responseDiv.innerHTML = "Thinking...";

    try {
      const res = await fetch("/JobInsightAI/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);

      const data = await res.json();
      
      // Convert Markdown to HTML
      const htmlResponse = marked.parse(data.res);

      responseDiv.innerHTML = `<strong>Gemini says:</strong><br>${htmlResponse}`;
    } catch (error) {
      console.error(error);
      responseDiv.innerHTML = "Something went wrong.";
    }
  });

