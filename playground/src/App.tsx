import { Routes, Route, useSearchParams } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import Designer from "./routes/Designer";
import Login from "./routes/Login";
import RequireAuth from "./components/RequireAuth";
import FormAndViewer from "./routes/FormAndViewer";
import Templates from "./routes/Templates";
import Header from "./components/Header";

export default function App() {
  const [searchParams] = useSearchParams();
  const isEmbedded = searchParams.get("embed") === "true";

  return (
    <div className="min-h-screen flex flex-col">
      {!isEmbedded && <Header />}
      <Routes>
        <Route path={"/login"} element={<Login />} />
        <Route path={"/"} element={<RequireAuth><Designer /></RequireAuth>} />
        <Route path={"/designer"} element={<RequireAuth><Designer /></RequireAuth>} />
        <Route path="/form-viewer" element={<FormAndViewer />} />
        <Route path="/templates" element={<Templates />} />
      </Routes>
      <ToastContainer />
    </div>
  );
}
