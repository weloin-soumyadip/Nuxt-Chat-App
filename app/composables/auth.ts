export const useAuth = () => {
  const user = useState("auth-user", () => null);
  const isLoggedIn = computed(() => !!user.value);
  
  const authChecked = useState("auth-checked", () => false);

  const checkLoggedIn = async () => {
    if(authChecked.value) return;

    const token = useCookie("token");
    if(!token.value) {
      authChecked.value = true;
      user.value = null;
      return;
    }

    try {
      const res: any = $fetch(`${useRuntimeConfig().public.baseUrl}/user/me`, {
        method: 'GET',
        credentials: "include"
      });
      if(res.success){
        user.value = res.user;
      }
    } catch (error: any) {
      user.value = null;
      console.error("error while getting user details: ", error.message);
    } finally {
      authChecked.value = true;
    }
  }

  return {
    user,
    isLoggedIn,
    checkLoggedIn
  }
}
