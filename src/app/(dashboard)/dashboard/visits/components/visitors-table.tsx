"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, RefreshCw } from "lucide-react";

interface Visitor {
  id: string;
  ip: string;
  country?: string;
  city?: string;
  userAgent?: string;
  browser?: string;
  os?: string;
  device?: string;
  path: string;
  visitedAt: string;
  referrer?: string;
}

interface PaginationData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function VisitorsTable() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    limit: 50,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVisitors = async (page = 1) => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/visitors?page=${page}&limit=${pagination.limit}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch visitors");
      }
      const data = await response.json();
      setVisitors(data.visitors);
      setPagination(data.pagination);
      setError(null);
    } catch (err) {
      console.error("Error fetching visitors:", err);
      setError("Failed to load visitor data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  const handlePageChange = (page: number) => {
    fetchVisitors(page);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  const renderPaginationLinks = () => {
    const { page, totalPages } = pagination;
    const links = [];

    // Previous page
    links.push(
      <PaginationItem key="prev">
        <PaginationPrevious
          onClick={() => page > 1 && handlePageChange(page - 1)}
          className={
            page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"
          }
        />
      </PaginationItem>
    );

    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      links.push(
        <PaginationItem key={i}>
          <PaginationLink
            onClick={() => handlePageChange(i)}
            isActive={page === i}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }

    // Next page
    links.push(
      <PaginationItem key="next">
        <PaginationNext
          onClick={() => page < totalPages && handlePageChange(page + 1)}
          className={
            page === totalPages
              ? "pointer-events-none opacity-50"
              : "cursor-pointer"
          }
        />
      </PaginationItem>
    );

    return links;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search visitors..."
            className="pl-8"
            // TODO: Add search functionality
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => fetchVisitors(pagination.page)}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {error ? (
        <div className="rounded-lg border p-4 text-center text-red-600">
          {error}
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>IP Address</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Browser/OS</TableHead>
                <TableHead>Page Visited</TableHead>
                <TableHead>Date/Time</TableHead>
                <TableHead>Referrer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array(5)
                  .fill(0)
                  .map((_, index) => (
                    <TableRow key={index}>
                      {Array(6)
                        .fill(0)
                        .map((_, cellIndex) => (
                          <TableCell key={cellIndex}>
                            <div className="h-4 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                          </TableCell>
                        ))}
                    </TableRow>
                  ))
              ) : visitors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-4">
                    No visitors data available
                  </TableCell>
                </TableRow>
              ) : (
                visitors.map((visitor) => (
                  <TableRow key={visitor.id}>
                    <TableCell className="font-medium">{visitor.ip}</TableCell>
                    <TableCell>
                      {visitor.country || visitor.city
                        ? `${visitor.country || ""} ${
                            visitor.city ? `(${visitor.city})` : ""
                          }`
                        : "Unknown"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span>{visitor.browser || "Unknown"}</span>
                        <span className="text-xs text-muted-foreground">
                          {visitor.os || "Unknown"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {visitor.path}
                    </TableCell>
                    <TableCell>{formatDate(visitor.visitedAt)}</TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {visitor.referrer || "Direct"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {!loading && !error && pagination.totalPages > 0 && (
        <Pagination>
          <PaginationContent>{renderPaginationLinks()}</PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
