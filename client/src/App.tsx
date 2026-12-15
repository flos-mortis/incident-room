import { useEffect, useState } from "react";
import "./App.css";

type ApiResponse = { message: string };

function App() {
	const [data, setData] = useState<ApiResponse | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetch("http://127.0.0.1:3000/api")
			.then((res) => res.json())
			.then((data) => {
				setData(data);
				setLoading(false);
			});
	}, []);

	return <div>{loading ? "Loading..." : data ? data.message : "Error"}</div>;
}

export default App;
