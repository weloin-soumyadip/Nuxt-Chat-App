<script lang="ts" setup>
import * as z from "zod";
import type { FormSubmitEvent } from "@nuxt/ui";

const toast = useToast();

const gotOtp = ref<boolean>(false);
const loading = ref(false);
const pin = ref([]);

watch(pin, () => {
  verifyOtpState.otp = pin.value.join(""); // convert array → string
});

const getOtpSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .max(10, "Must be at max 10 digits"),
});

type GetOtpSchema = z.output<typeof getOtpSchema>;

// form state
const getOtpState = reactive<Partial<GetOtpSchema>>({
  phoneNumber: "",
});

const verifyOtpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, "OTP must be exactly 6 digits"),
});

type VerifyOtpSchema = z.output<typeof verifyOtpSchema>;

const verifyOtpState = reactive<Partial<VerifyOtpSchema>>({
  otp: "",
});

async function onSubmit(event: FormSubmitEvent<GetOtpSchema>) {
  const payload = event.data;
  if (!payload) return;
  loading.value = true;
  try {
    const res: any = await $fetch(
      `${useRuntimeConfig().public.apiUrl}/users/omni-login`,
      {
        method: "POST",
        body: {
          mobile_no: payload.phoneNumber,
        },
      }
    );
    if (res.status === "success") {
      const token = useCookie("validateToken");
      token.value = res.validateToken;
      gotOtp.value = true;
      toast.add({
        title: "OTP sent successfully!",
        color: "success",
      });
    }
  } catch (error: any) {
    console.error(error.message);
    toast.add({
      title: "Failed to send OTP!",
      description: error.message,
      color: "error",
    });
  } finally {
    loading.value = false;
  }
}

async function onVerify(event: FormSubmitEvent<VerifyOtpSchema>) {
  const payload = event.data;
  if (!payload) return;
  loading.value = true;

  try {
    console.log("OTP:", event.data.otp);
    const token = useCookie("validateToken");
    // Call verify OTP API here
    const res: any = await $fetch(
      `${useRuntimeConfig().public.apiUrl}/users/validate`,
      {
        method: "POST",
        body: {
          otp: payload.otp,
        },
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      }
    );
    if (res.status === "success") {
      const token = useCookie("token");
      token.value = res.accessToken;
      const valToken = useCookie("validateToken");
      valToken.value = null;
      navigateTo("/user")
      toast.add({
        title: "OTP verified successfully",
        color: "success",
      });
    }
  } catch (error: any) {
    toast.add({
      title: "Invalid OTP",
      color: "error",
    });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4"
  >
    <UCard class="w-full max-w-sm">
      <!-- Header -->
      <template #header>
        <div class="text-center space-y-1">
          <h1 class="text-xl font-semibold">Login</h1>
          <p v-if="!gotOtp" class="text-sm text-gray-500">
            Enter your phone number to continue
          </p>
          <p v-else class="text-sm text-gray-500">Enter the otp</p>
        </div>
      </template>

      <!-- Phone Number Form -->
      <UForm
        v-if="!gotOtp"
        :schema="getOtpSchema"
        :state="getOtpState"
        class="space-y-4 flex flex-col gap-2"
        @submit="onSubmit"
      >
        <UFormField label="Phone Number" name="phoneNumber" required>
          <UInput
            v-model="getOtpState.phoneNumber"
            type="tel"
            placeholder="Enter phone number"
            icon="i-lucide-phone"
            size="lg"
            class="w-full"
          />
        </UFormField>

        <UButton
          type="submit"
          block
          size="lg"
          color="primary"
          :loading="loading"
          :disabled="loading"
        >
          Continue
        </UButton>
      </UForm>

      <!-- OTP FORM -->

      <UForm
        v-else
        :schema="verifyOtpSchema"
        :state="verifyOtpState"
        class="space-y-4 flex flex-col gap-2"
        @submit="onVerify"
      >
        <UFormField name="otp" required class="text-center">
          <div class="flex justify-center">
            <UPinInput
              type="number"
              otp
              v-model="pin"
              :length="6"
              size="xl"
              autofocus
              class="mx-auto"
            />
          </div>
        </UFormField>

        <UButton
          type="submit"
          block
          size="lg"
          color="primary"
          :loading="loading"
          :disabled="verifyOtpState.otp?.length !== 6 || loading"
        >
          Verify OTP
        </UButton>
      </UForm>

      <!-- Footer -->
      <template #footer>
        <p class="text-xs text-center text-gray-500">
          By continuing, you agree to our
          <span class="underline cursor-pointer">Terms</span> &
          <span class="underline cursor-pointer">Privacy Policy</span>
        </p>
      </template>
    </UCard>
  </div>
</template>