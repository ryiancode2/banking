import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Loading() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Welcome Header Skeleton */}
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-48" />
                </div>
            </div>

            {/* Summary Cards Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                    <Card key={i} className="border-border shadow-sm">
                        <CardContent className="pt-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <Skeleton className="h-3 w-20" />
                                    <Skeleton className="h-7 w-32" />
                                </div>
                                <Skeleton className="w-10 h-10 rounded" />
                            </div>
                            <Skeleton className="h-3 w-24" />
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Accounts Section Skeleton */}
                    <div className="space-y-4">
                        <Skeleton className="h-6 w-32" />
                        <div className="space-y-3">
                            {[1, 2].map((i) => (
                                <Card key={i} className="border-border">
                                    <CardContent className="p-4 flex items-center gap-4">
                                        <Skeleton className="w-12 h-12 rounded-full" />
                                        <div className="space-y-2 flex-1">
                                            <Skeleton className="h-4 w-1/3" />
                                            <Skeleton className="h-3 w-1/4" />
                                        </div>
                                        <Skeleton className="h-6 w-24" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Transactions Section Skeleton */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Skeleton className="h-6 w-40" />
                            <Skeleton className="h-4 w-16" />
                        </div>
                        <Card className="border-border">
                            <CardContent className="p-0">
                                <div className="divide-y divide-border">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <div key={i} className="p-4 flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-3 flex-1">
                                                <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                                                <div className="space-y-2 flex-1">
                                                    <Skeleton className="h-4 w-1/2 max-w-[200px]" />
                                                    <Skeleton className="h-3 w-1/3 max-w-[120px]" />
                                                </div>
                                            </div>
                                            <div className="space-y-2 text-right">
                                                <Skeleton className="h-4 w-20 ml-auto" />
                                                <Skeleton className="h-3 w-12 ml-auto" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Sidebar Skeleton */}
                <div className="space-y-6">
                    <div className="space-y-4">
                        <Skeleton className="h-6 w-24" />
                        <Card className="border-border aspect-[1.586/1]">
                            <CardContent className="h-full p-4 flex flex-col justify-between">
                                <div className="flex justify-between items-start">
                                    <Skeleton className="h-8 w-12" />
                                    <Skeleton className="h-4 w-16" />
                                </div>
                                <div className="space-y-4">
                                    <Skeleton className="h-5 w-48" />
                                    <div className="flex justify-between items-end">
                                        <Skeleton className="h-4 w-24" />
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="border-border overflow-hidden">
                        <CardHeader className="pb-2">
                            <Skeleton className="h-4 w-24" />
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <div className="space-y-2">
                                {[1, 2, 3, 4].map((i) => (
                                    <Skeleton key={i} className="h-12 w-full rounded-lg" />
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
