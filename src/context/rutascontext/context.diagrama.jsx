import { Outlet } from "react-router-dom"
import { ContextDiagramaProvider } from "../diagrama.context"



export const ContextDiagrama = () => {
    return <ContextDiagramaProvider>
                <Outlet/>
            </ContextDiagramaProvider>
}