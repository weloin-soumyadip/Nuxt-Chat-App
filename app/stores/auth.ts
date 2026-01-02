import { defineStore } from 'pinia'

export const useMyAuthStore = defineStore("auth", ()=> {
  const toast = useToast();

  const userData = ref<{ name: string, email: string, password: string } | null>(null);

  const userRegistration = async (userData: { name: string, email: string, password: string }) => {
    try {
      const res: any = await $fetch('/api/auth/registration', {
        method: "POST",
        body: userData
      });
      if(res.success) {
        toast.add({
          title: "User registration done!",
          color: "success"
        })
      }
    } catch (error: any) {
      console.error("Error is: ", error);
      toast.add({
        title: "Registration error!",
        description: error.message || "error during registration",
        color: 'error'
      });
    }
  }

  const userLogin = async (userData: {email: string, password: string}) => {
    try {
      const res: any = await $fetch("/api/auth/login", {
        method: "POST",
        body: userData
      });
      if(res.success) {
        toast.add({
          title: "Login successfull!",
          color: "success"
        })
      }
    } catch (error: any) {
      console.error("Error while login ", error.message);
      toast.add({
        title: "Login error!",
        description: error.message || "Something went weong while login!",
        color: "error"
      })
    }
  }

  const userLogout = async () => {
    try {
      const res: any = await $fetch("/api/auth/logout");
      if(res.success) {
        toast.add({
          title: "Logout successfull!",
          color: "success"
        })
      }
    } catch (error: any) {
      console.error("Error while logginout!", error.message);
      toast.add({
        title: "Logout error!",
        color: "error"
      });
    }
  }

  return {
    userData,
    userRegistration,
    userLogin,
    userLogout
  }
})
