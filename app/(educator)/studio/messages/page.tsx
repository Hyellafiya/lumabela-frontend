"use client";
import * as React from "react";
import { MessagesView } from "@/components/messages/messages-view";
export default function EducatorMessagesPage() { return <React.Suspense><MessagesView perspective="educator" /></React.Suspense>; }
