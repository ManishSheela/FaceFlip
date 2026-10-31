"use client";

import { useCallback, useEffect, useState } from "react";
import { COPY } from "@/constants";
import { api } from "@/lib/api";
import type { FriendsList } from "@/types";
import { useToast } from "@/context/toast-provider";

type FriendsStatus = "loading" | "ready" | "error";

export function useFriends() {
	const showToast = useToast();
	const [list, setList] = useState<FriendsList>({ friends: [], requests: [] });
	const [status, setStatus] = useState<FriendsStatus>("loading");

	const load = useCallback(async () => {
		setStatus("loading");
		const fetched = await api.fetchFriends();
		if (!fetched) {
			setStatus("error");
			return;
		}
		setList(fetched);
		setStatus("ready");
	}, []);

	useEffect(() => {
		void load();
	}, [load]);

	const respond = useCallback(
		async (friendshipId: string, accept: boolean) => {
			if (await api.respondToFriendRequest(friendshipId, accept)) await load();
			else showToast(COPY.toasts.friendRespondFailed);
		},
		[load, showToast],
	);

	const remove = useCallback(
		async (friendshipId: string) => {
			if (await api.removeFriend(friendshipId)) await load();
			else showToast(COPY.toasts.friendRespondFailed);
		},
		[load, showToast],
	);

	return { ...list, status, reload: load, respond, remove };
}
