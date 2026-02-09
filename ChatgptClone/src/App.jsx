import { useEffect, useRef, useState } from "react";


export default function App() {
const [messages, setMessages] = useState([
{ role: "assistant", content: "Hi! I'm your AI assistant 🤖" },
]);
const [input, setInput] = useState("");
const [loading, setLoading] = useState(false);
const [dark, setDark] = useState(true);
const bottomRef = useRef(null);
const apikey ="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"

useEffect(() => {
bottomRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages, loading]);


async function sendMessage() {
if (!input.trim()) return;


const userMsg = { role: "user", content: input };
setMessages((prev) => [...prev, userMsg]);
setInput("");
setLoading(true);


try {
const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
method: "POST",
headers: {
"Content-Type": "application/json",
"Authorization": `Bearer ${apikey}`,
},
body: JSON.stringify({
model: "tngtech/deepseek-r1t2-chimera:free",
messages: [...messages, userMsg],
}),
});


const data = await res.json();
const aiText = data.choices[0].message.content;


typeEffect(aiText);
} catch (e) {
setMessages((prev) => [
...prev,
{ role: "assistant", content: "Error getting response." },
]);
setLoading(false);
}
}


// Typing animation
function typeEffect(text) {
let i = 0;
const interval = setInterval(() => {
i++;
setMessages((prev) => {
const last = prev[prev.length - 1];
if (last?.typing) {
return [...prev.slice(0, -1), { ...last, content: text.slice(0, i) }];
}
return [...prev, { role: "assistant", content: text.slice(0, i), typing: true }];
});
if (i >= text.length) {
clearInterval(interval);
setMessages((prev) => {
const last = prev[prev.length - 1];
return [...prev.slice(0, -1), { role: "assistant", content: last.content }];
});
setLoading(false);
}
}, 20);
}


return (
<div className={dark ? "dark" : ""}>
<div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
{/* Header */}
<div className="p-4 flex justify-between items-center border-b dark:border-gray-700">
<h1 className="text-lg font-semibold text-gray-800 dark:text-white">ChatGPT Clone</h1>
<button
onClick={() => setDark(!dark)}
className="text-sm px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 dark:text-white"
>
{dark ? "Light" : "Dark"}
</button>
</div>


{/* Chat Area */}
<div className="flex-1 overflow-y-auto p-4 space-y-3">
{messages.map((m, i) => (
<div
key={i}
className={`max-w-[80%] px-4 py-2 rounded-lg text-sm whitespace-pre-wrap
${m.role === "user"
? "ml-auto bg-blue-600 text-white"
: "mr-auto bg-gray-200 dark:bg-gray-700 dark:text-white"}`}
>
{m.content}
</div>
))}


{loading && (
<div className="mr-auto text-sm text-gray-500">AI is typing…</div>
)}
<div ref={bottomRef} />
</div>


{/* Input */}
<div className="p-4 border-t dark:border-gray-700 flex gap-2">
<input
value={input}
onChange={(e) => setInput(e.target.value)}
onKeyDown={(e) => e.key === "Enter" && sendMessage()}
placeholder="Send a message"
className="flex-1 px-4 py-2 rounded bg-white dark:bg-gray-800 dark:text-white outline-none"
/>
<button
onClick={sendMessage}
className="px-4 py-2 rounded bg-blue-600 text-white"
>
Send
</button>
</div>
</div>
</div>
);
}
