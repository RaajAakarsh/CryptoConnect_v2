import { Toaster } from "sonner";
import AppRouter from "./router/AppRouter";

function App() {
    return (
        <>
            <Toaster
                theme="dark"
                position="top-right"
                richColors
                closeButton
            />
            <AppRouter />
        </>
    );
}

export default App;