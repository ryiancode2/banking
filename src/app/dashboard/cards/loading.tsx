import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Loading() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-64" />
                </div>
                <Skeleton className="h-10 w-40" />
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <Skeleton className="h-6 w-32" />
                    {[1, 2].map((i) => (
                        <Card key={i} className="border-border aspect-[1.586/1]">
                            <CardContent className="h-full p-6 flex flex-col justify-between">
                                <div className="flex justify-between items-start">
                                    <Skeleton className="h-8 w-12" />
                                    <Skeleton className="h-4 w-16" />
                                </div>
                                <div className="space-y-6">
                                    <Skeleton className="h-6 w-56" />
                                    <div className="flex justify-between items-center">
                                        <div className="space-y-2">
                                            <Skeleton className="h-3 w-16" />
                                            <Skeleton className="h-4 w-24" />
                                        </div>
                                        <Skeleton className="h-10 w-10 rounded-full" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <Skeleton className="h-6 w-36" />
                    <Card className="border-border">
                        <CardHeader className="border-b border-border bg-muted/30">
                            <Skeleton className="h-5 w-40" />
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-border">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <Skeleton className="w-12 h-12 rounded bg-muted" />
                                            <div className="space-y-2">
                                                <Skeleton className="h-4 w-32" />
                                                <Skeleton className="h-3 w-48" />
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Skeleton className="h-9 w-24 rounded-md" />
                                            <Skeleton className="h-9 w-24 rounded-md" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
