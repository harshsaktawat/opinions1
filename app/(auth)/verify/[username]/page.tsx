'use client'

import { Form, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'          
import { Button } from '@/components/ui/button'        
import { verifyschema } from '@/schemas/verifySchema'
import { ApiResponse } from '@/types/ApiResponse'
import { zodResolver } from '@hookform/resolvers/zod'
import axios, { AxiosError } from 'axios'
import { useParams } from 'next/navigation'
import { useRouter } from 'next/navigation'            
import React from 'react'
import { useForm } from 'react-hook-form'              
import { toast } from 'sonner'                        
import * as z from 'zod'

const VerifyAccount = () => {                         

    const router = useRouter()
    const params = useParams<{ username: string }>()

    const form = useForm<z.infer<typeof verifyschema>>({
        resolver: zodResolver(verifyschema),
    });

    const onSubmit = async (data: z.infer<typeof verifyschema>) => {
        try {
            const response = await axios.post<ApiResponse>('/api/verify-code', {
                username: params.username,
                code: data.code
            })

            toast.success(response.data.message)      
            router.replace('/sign-in')                 

        } catch (error) {
            console.error('Error during verification:', error);
            const axiosError = error as AxiosError<ApiResponse>;
            let errorMessage = axiosError.response?.data.message
                ?? 'Error verifying account. Please try again.';
            toast.error(errorMessage);
        }
    }

    return (
        <div className='flex justify-center items-center min-h-screen bg-gray-100'>
            <div className='w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md'>
                <div className='text-center'>
                    <h1 className='text-4xl font-extrabold tracking-tight lg:text-5xl mb-6'>
                        Verify Your Account
                    </h1>
                    <p className='mb-4'>Enter the verification code sent to your email</p>
                </div>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            name="code"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Verification Code</FormLabel>
                                    <Input {...field} />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className='w-full'>
                            Verify
                        </Button>
                    </form>
                </Form>
            </div>
        </div>
    )
}

export default VerifyAccount