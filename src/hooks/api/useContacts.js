import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ContactAPI,
  ContactCallsAPI,
  ContactLookupAPI,
  ContactsAPI,
} from "@/lib/API";
import { requestApi } from "@/lib/apiClient";
import { queryKeys } from "@/hooks/api/queryKeys";

function withQueryParams(path, params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
}

function unwrapContact(payload) {
  return payload?.data ?? payload;
}

function contactPath(id) {
  return ContactAPI.replace(":contact", encodeURIComponent(id));
}

export function useContacts(params = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.contactList(params),
    queryFn: () => requestApi(withQueryParams(ContactsAPI, params)),
    enabled,
  });
}

export function useContactLookup(params = {}, enabled = true) {
  const hasParams = Object.values(params).some(
    (value) => value !== undefined && value !== null && value !== "",
  );

  return useQuery({
    queryKey: queryKeys.contactLookup(params),
    queryFn: async () => unwrapContact(await requestApi(withQueryParams(ContactLookupAPI, params))),
    enabled: enabled && hasParams,
  });
}

export function useContact(id, enabled = true) {
  return useQuery({
    queryKey: queryKeys.contact(id),
    queryFn: async () => unwrapContact(await requestApi(contactPath(id))),
    enabled: Boolean(id) && enabled,
  });
}

export function useContactCalls(id, params = {}, enabled = true) {
  const path = ContactCallsAPI.replace(":contact", encodeURIComponent(id ?? ""));

  return useQuery({
    queryKey: queryKeys.contactCalls(id, params),
    queryFn: () => requestApi(withQueryParams(path, params)),
    enabled: Boolean(id) && enabled,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values) =>
      unwrapContact(await requestApi(ContactsAPI, { method: "POST", body: values })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.contacts }),
  });
}

export function useUpdateContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, values }) =>
      unwrapContact(
        await requestApi(contactPath(id), { method: "PATCH", body: values }),
      ),
    onSuccess: (contact, { id }) => {
      if (contact) queryClient.setQueryData(queryKeys.contact(id), contact);
      return queryClient.invalidateQueries({ queryKey: queryKeys.contacts });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) =>
      requestApi(contactPath(id), { method: "DELETE" }),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.contact(id) });
      queryClient.removeQueries({ queryKey: ["contacts", "detail", id, "calls"] });
      return queryClient.invalidateQueries({ queryKey: queryKeys.contacts });
    },
  });
}
