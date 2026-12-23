import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { watchAccountChanges, type Account } from "../api/account";

export default function AccountSessionSync() {
  const client = useQueryClient();
  useEffect(() => {
    let active = true;
    let generation = 0;
    let unsubscribe: (() => void) | undefined;
    void watchAccountChanges((account) => {
      if (!active) return;
      const revision = ++generation;
      const previous = client.getQueryData<Account | null>(["account"]);
      const changed = previous?.user.id !== account?.user.id;
      void Promise.all([
        client.cancelQueries({ queryKey: ["account"] }),
        ...(changed
          ? [
              client.cancelQueries({ queryKey: ["progress"] }),
              client.cancelQueries({ queryKey: ["question-notes"] }),
            ]
          : []),
      ]).then(() => {
        if (!active || revision !== generation) return;
        if (changed) {
          client.removeQueries({ queryKey: ["progress"] });
          client.removeQueries({ queryKey: ["question-notes"] });
        }
        client.setQueryData(["account"], account);
      });
    })
      .then((cleanup) => {
        if (active) unsubscribe = cleanup;
        else cleanup();
      })
      .catch(() => {
        if (active) void client.invalidateQueries({ queryKey: ["account"] });
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [client]);
  return null;
}
