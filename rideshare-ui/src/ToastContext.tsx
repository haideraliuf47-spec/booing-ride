import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

interface ToastStuff {
  showMsg: (txt: string, success?: boolean) => void;
}

const ToastStuff = createContext<ToastStuff | null>(null);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [msg, setMsg] = useState("");
  const [good, setGood] = useState(true);

  const showMsg = (txt: string, success = true) => {
    setMsg(txt);
    setGood(success);
     
    const t = setTimeout(() => setMsg(""), 3000);
     
  };

  return (
     <ToastStuff.Provider value={{ showMsg }}>
      {msg ? (
        <div
          className={"toast " + (good ? "ok" : "fail")}
          onClick={() => setMsg("")}
        >
          {msg}
        </div>
      ) : null}
      {children}
    </ToastStuff.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastStuff);
  if (ctx == null) throw new Error("ToastProvider missing");
  return ctx;
};