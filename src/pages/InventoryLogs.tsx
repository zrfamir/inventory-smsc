
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, LogIn, LogOut, Clock, Plus, Edit, Trash2, FileSpreadsheet, Filter, SortAsc, SortDesc, ChevronLeft, ChevronRight, Activity } from "lucide-react";
import { PageLayout } from "@/components/ui/page-layout";
import { inventoryLogService, type InventoryLogEntry } from "@/services";
import { ActivityLogsTable } from "@/components/activity-logs/ActivityLogsTable";

type SortOption = 'date-desc' | 'date-asc' | 'action' | 'item' | 'user';
type ActionFilter = 'all' | 'check-in' | 'check-out' | 'add' | 'update' | 'delete' | 'import';

const InventoryLogs = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [logs, setLogs] = useState<InventoryLogEntry[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [actionFilter, setActionFilter] = useState<ActionFilter>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);

  useEffect(() => {
    const initializeLogs = async () => {
      try {
        // Ensure logs are loaded from database
        await inventoryLogService.ensureInitialized();
        setLogs(inventoryLogService.getAllLogs());
      } catch (error) {
        console.error('Error loading logs:', error);
        // Still show local logs if database fails
        setLogs(inventoryLogService.getAllLogs());
      }
    };

    initializeLogs();

    // Subscribe to log changes
    const unsubscribe = inventoryLogService.subscribe(setLogs);

    return unsubscribe;
  }, []);

  // Get available months and years from logs
  const getAvailableMonths = () => {
    const months = new Set<string>();
    logs.forEach(log => {
      const date = new Date(log.timestamp);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months.add(monthKey);
    });
    return Array.from(months).sort().reverse();
  };

  const getAvailableYears = () => {
    const years = new Set<string>();
    logs.forEach(log => {
      const date = new Date(log.timestamp);
      years.add(date.getFullYear().toString());
    });
    return Array.from(years).sort().reverse();
  };

  // Filter and sort logs
  const filteredAndSortedLogs = logs
    .filter(log => {
      // Text search filter
      const matchesSearch = searchTerm === '' || 
        log.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.itemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.location && log.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (log.subLocation && log.subLocation.toLowerCase().includes(searchTerm.toLowerCase()));

      // Action filter
      const matchesAction = actionFilter === 'all' || log.action === actionFilter;

      // Date filters
      const logDate = new Date(log.timestamp);
      const logYear = logDate.getFullYear().toString();
      const logMonth = `${logYear}-${String(logDate.getMonth() + 1).padStart(2, '0')}`;
      
      const matchesYear = selectedYear === 'all' || logYear === selectedYear;
      const matchesMonth = selectedMonth === 'all' || logMonth === selectedMonth;

      return matchesSearch && matchesAction && matchesYear && matchesMonth;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        case 'date-asc':
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        case 'action':
          return a.action.localeCompare(b.action);
        case 'item':
          return a.itemName.localeCompare(b.itemName);
        case 'user':
          return a.user.localeCompare(b.user);
        default:
          return 0;
      }
    });

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'check-in':
        return <LogIn className="h-3 w-3 mr-1" />;
      case 'check-out':
        return <LogOut className="h-3 w-3 mr-1" />;
      case 'add':
        return <Plus className="h-3 w-3 mr-1" />;
      case 'update':
        return <Edit className="h-3 w-3 mr-1" />;
      case 'delete':
        return <Trash2 className="h-3 w-3 mr-1" />;
      case 'import':
        return <FileSpreadsheet className="h-3 w-3 mr-1" />;
      default:
        return null;
    }
  };

  const getActionColor = (action: string) => {
                    switch (action) {
                      case 'check-in':
                      case 'add':
                        return "status-success";
                      case 'check-out':
                        return "status-warning";
                      case 'update':
                        return "status-info";
                      case 'delete':
                        return "status-error";
                      case 'import':
                        return "bg-accent/10 text-accent border-accent/20";
                      default:
                        return "bg-muted/20 text-muted-foreground border-muted/30";
                    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'check-in':
        return 'Check In';
      case 'check-out':
        return 'Check Out';
      case 'add':
        return 'Added';
      case 'update':
        return 'Updated';
      case 'delete':
        return 'Deleted';
      case 'import':
        return 'Imported';
      default:
        return action;
    }
  };

  const getTodayStats = () => {
    const today = new Date().toDateString();
    const todayLogs = logs.filter(log => 
      new Date(log.timestamp).toDateString() === today
    );
    
    return {
      total: todayLogs.length,
      checkIns: todayLogs.filter(log => log.action === 'check-in').length,
      checkOuts: todayLogs.filter(log => log.action === 'check-out').length
    };
  };

  const getFilteredStats = () => {
    return {
      total: filteredAndSortedLogs.length,
      checkIns: filteredAndSortedLogs.filter(log => log.action === 'check-in').length,
      checkOuts: filteredAndSortedLogs.filter(log => log.action === 'check-out').length,
      adds: filteredAndSortedLogs.filter(log => log.action === 'add').length,
    };
  };

  const todayStats = getTodayStats();
  const filteredStats = getFilteredStats();
  const availableMonths = getAvailableMonths();
  const availableYears = getAvailableYears();

  const formatMonthDisplay = (monthKey: string) => {
    const [year, month] = monthKey.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setActionFilter('all');
    setSelectedMonth('all');
    setSelectedYear('all');
    setSortBy('date-desc');
    setCurrentPage(1); // Reset to first page when clearing filters
  };

  // Pagination calculations
  const totalFilteredLogs = filteredAndSortedLogs.length;
  const totalPages = Math.ceil(totalFilteredLogs / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLogs = filteredAndSortedLogs.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, actionFilter, selectedMonth, selectedYear, sortBy]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(parseInt(value));
    setCurrentPage(1);
  };

  // Generate page numbers for pagination
  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  return (
    <PageLayout 
      title="Inventory Logs"
      description="Track all inventory activities and changes"
      titleIcon={<Activity className="h-8 w-8 text-primary" />}
      padding="compact"
    >
      <div className="space-y-2xl">
        {/* Stats Overview */}
        <div className="grid gap-lg md:grid-cols-4">
          <Card className="card-modern">
            <CardContent className="p-lg">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-caption">Total Activities</p>
                  <p className="text-2xl font-bold text-foreground">{logs.length}</p>
                  <p className="text-caption">Filtered: {filteredStats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-modern">
            <CardContent className="p-lg">
              <div className="flex items-center space-x-2">
                <LogIn className="h-5 w-5 text-success" />
                <div>
                  <p className="text-caption">Check-ins</p>
                  <p className="text-2xl font-bold text-foreground">{filteredStats.checkIns}</p>
                  <p className="text-caption">Today: {todayStats.checkIns}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-modern">
            <CardContent className="p-lg">
              <div className="flex items-center space-x-2">
                <LogOut className="h-5 w-5 text-warning" />
                <div>
                  <p className="text-caption">Check-outs</p>
                  <p className="text-2xl font-bold text-foreground">{filteredStats.checkOuts}</p>
                  <p className="text-caption">Today: {todayStats.checkOuts}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-modern">
            <CardContent className="p-lg">
              <div className="flex items-center space-x-2">
                <Plus className="h-5 w-5 text-accent" />
                <div>
                  <p className="text-caption">Items Added</p>
                  <p className="text-2xl font-bold text-foreground">{filteredStats.adds}</p>
                  <p className="text-caption">All time</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="card-modern">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Search
            </CardTitle>
            <CardDescription>
              Filter and sort inventory activities
            </CardDescription>
          </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by item name, item ID, user, reason, or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 input-modern"
                  />
              </div>

              {/* Filter Controls */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                {/* Sort By */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Sort By</label>
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                    <SelectTrigger className="input-modern">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date-desc">
                        <div className="flex items-center gap-2">
                          <SortDesc className="h-4 w-4" />
                          Newest First
                        </div>
                      </SelectItem>
                      <SelectItem value="date-asc">
                        <div className="flex items-center gap-2">
                          <SortAsc className="h-4 w-4" />
                          Oldest First
                        </div>
                      </SelectItem>
                      <SelectItem value="action">Action</SelectItem>
                      <SelectItem value="item">Item Name</SelectItem>
                      <SelectItem value="user">User</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Action Filter */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Action</label>
                  <Select value={actionFilter} onValueChange={(value) => setActionFilter(value as ActionFilter)}>
                    <SelectTrigger className="input-modern">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Actions</SelectItem>
                      <SelectItem value="check-in">Check In</SelectItem>
                      <SelectItem value="check-out">Check Out</SelectItem>
                      <SelectItem value="add">Added</SelectItem>
                      <SelectItem value="update">Updated</SelectItem>
                      <SelectItem value="delete">Deleted</SelectItem>
                      <SelectItem value="import">Imported</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Year Filter */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Year</label>
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="input-modern">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Years</SelectItem>
                      {availableYears.map((year) => (
                        <SelectItem key={year} value={year}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Month Filter */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Month</label>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="input-modern">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Months</SelectItem>
                      {availableMonths.map((month) => (
                        <SelectItem key={month} value={month}>
                          {formatMonthDisplay(month)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Clear Filters */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-transparent">Actions</label>
                  <Button 
                    variant="outline" 
                    onClick={clearFilters}
                    className="w-full"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

        {/* Logs Table */}
        {totalFilteredLogs === 0 ? (
          <Card className="card-modern">
            <CardContent className="p-8 text-center text-muted-foreground">
              {logs.length === 0 ? (
                <div>
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No activity logs yet</p>
                  <p className="text-sm">Start adding or modifying inventory items to see activity here</p>
                </div>
              ) : (
                <div>
                  <p>No logs match your search and filter criteria</p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <ActivityLogsTable data={filteredAndSortedLogs} />
        )}
      </div>
    </PageLayout>
  );
};

export default InventoryLogs;
