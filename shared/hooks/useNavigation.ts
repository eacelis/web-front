// src/hooks/useNavigation.ts
"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";

interface NavigationOptions {
  replace?: boolean;
  scroll?: boolean;
}

export function useNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  const navigateTo = useCallback(
    (path: string, options: NavigationOptions = {}) => {
      const { replace = false, scroll = true } = options;
      if (replace) {
        router.replace(path, { scroll });
      } else {
        router.push(path, { scroll });
      }
    },
    [router]
  );

  const goBack = useCallback(() => {
    router.back();
  }, [router]);

  const goHome = useCallback(() => {
    router.push("/");
  }, [router]);

  const isActivePath = useCallback(
    (path: string) => {
      return pathname === path;
    },
    [pathname]
  );

  return {
    navigateTo,
    goBack,
    goHome,
    currentPath: pathname,
    isActivePath,
  };
}