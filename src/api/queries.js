import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mockApi } from "./mockDb";

export const useCustomers = () => useQuery({ queryKey: ["customers"], queryFn: mockApi.getCustomers });
export const useCustomer = (email) => useQuery({ 
  queryKey: ["customer", email], 
  queryFn: () => mockApi.getCustomerByEmail(email),
  enabled: !!email
});
export const useCreateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mockApi.createCustomer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] }),
  });
};
export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }) => mockApi.updateCustomer(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] }),
  });
};
export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => mockApi.deleteCustomer(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] }),
  });
};

export const useProviders = () => useQuery({ queryKey: ["providers"], queryFn: mockApi.getProviders });
export const useProvider = (id) => useQuery({ queryKey: ["provider", id], queryFn: () => mockApi.getProviderById(id), enabled: !!id });
export const useCreateProvider = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mockApi.createProvider,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["providers"] }),
  });
};
export const useUpdateProvider = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }) => mockApi.updateProvider(id, updates),
    onSuccess: (_, v) => {
      queryClient.invalidateQueries({ queryKey: ["providers"] });
      queryClient.invalidateQueries({ queryKey: ["provider", v.id] });
    },
  });
};
export const useDeleteProvider = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => mockApi.deleteProvider(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["providers"] }),
  });
};

export const useServices = () => useQuery({ queryKey: ["services"], queryFn: mockApi.getServices });
export const useCreateService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mockApi.createService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
  });
};

export const useRequests = () => useQuery({ queryKey: ["requests"], queryFn: mockApi.getRequests, refetchInterval: 15000 });
export const useCustomerRequests = (customer_id) => useQuery({
  queryKey: ["requests", "customer", customer_id],
  queryFn: () => mockApi.getRequestsByCustomer(customer_id),
  enabled: !!customer_id,
  refetchInterval: 10000,
});
export const useProviderRequests = (provider_id) => useQuery({
  queryKey: ["requests", "provider", provider_id],
  queryFn: () => mockApi.getRequestsByProvider(provider_id),
  enabled: !!provider_id,
  refetchInterval: 10000,
});

export const useCreateRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mockApi.createRequest,
    onSuccess: (_, v) => {
      queryClient.invalidateQueries({ queryKey: ["requests"] });
      queryClient.invalidateQueries({ queryKey: ["requests", "customer", v.customer_id] });
    },
  });
};

export const useUpdateRequestStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ request_id, status }) => mockApi.updateRequestStatus(request_id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requests"] }),
  });
};

export const useAddRating = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mockApi.addRating,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["providers"] }),
  });
};

// === NOTIFICATIONS ===
export const useNotifications = (userId, role) => useQuery({
  queryKey: ["notifications", userId, role],
  queryFn: () => mockApi.getNotificationsByUser(userId, role),
  enabled: !!userId && !!role,
  refetchInterval: 5000, // Poll every 5 seconds for real-time feel
});

export const useCreateNotification = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mockApi.createNotification,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mockApi.markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }) => mockApi.markAllNotificationsRead(userId, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
};
