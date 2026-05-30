## 1. 架构设计

```mermaid
graph TD
    subgraph "数据采集层"
        A["检票闸机1"]
        B["检票闸机2"]
        C["检票闸机N"]
    end
    
    subgraph "接入网关层"
        D["OpenResty (Nginx + Lua)"]
    end
    
    subgraph "数据存储层"
        E["Redis\n- 实时计数器\n- 时间序列数据\n- 预测结果缓存"]
    end
    
    subgraph "预测计算层"
        F["Python 微服务\n- 时间序列分析\n-  Holt-Winters 算法\n- 每10秒运行"]
    end
    
    subgraph "前端展示层"
        G["React 大屏应用\n- DataV 组件\n- ECharts 图表\n- WebSocket/轮询"]
    end
    
    A --> D
    B --> D
    C --> D
    D -->|写入实时数据| E
    F -->|读取数据| E
    F -->|写入预测结果| E
    G -->|轮询/WebSocket| E
```

## 2. 技术说明

### 2.1 前端技术栈
- **框架**：React 18 + TypeScript + Vite
- **UI 组件**：@jiaminghi/data-view（DataV 大屏组件）
- **图表库**：echarts 5.x、echarts-for-react
- **状态管理**：zustand
- **样式**：tailwindcss 3
- **数据获取**：SSE/WebSocket + 轮询 fallback

### 2.2 接入层技术
- **OpenResty**：Nginx + LuaJIT，高并发数据接收
- **Lua 脚本**：实现 Redis 原子计数、数据校验

### 2.3 计算层技术
- **Python 3.10+**：轻量级预测微服务
- **redis-py**：Redis 客户端
- **statsmodels**：时间序列分析（Holt-Winters 指数平滑）
- **APScheduler**：定时任务调度

### 2.4 数据存储
- **Redis 7.x**：内存数据库，存储实时计数、时间序列、预测结果

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 监控大屏主页 |
| /api/gateway/upload | OpenResty 数据上传接口 |
| /api/data/realtime | 实时数据查询接口 |
| /api/data/prediction | 预测数据查询接口 |

## 4. API 定义

### 4.1 数据上传接口
```typescript
// 请求
interface GateUploadRequest {
  gateId: string;        // 闸机编号
  areaId: string;        // 区域编号
  timestamp: number;     // 时间戳
  passengerCount: number;// 通行人数
  cardType: string;      // 票卡类型
}

// 响应
interface GateUploadResponse {
  code: number;
  message: string;
  data: {
    success: boolean;
  };
}
```

### 4.2 实时数据接口
```typescript
interface RealtimeDataResponse {
  totalPassengers: number;           // 当前在园总人数
  areaData: AreaPassenger[];         // 各区域客流
  trendData: TrendPoint[];           // 24小时趋势数据
  latestRecords: GateRecord[];       // 最新刷卡记录
  alerts: AlertItem[];               // 预警信息
  weather: WeatherInfo;              // 天气信息
}

interface AreaPassenger {
  areaId: string;
  areaName: string;
  count: number;
  capacity: number;
  congestionLevel: 'low' | 'medium' | 'high';
}

interface TrendPoint {
  timestamp: number;
  count: number;
}

interface GateRecord {
  gateId: string;
  areaId: string;
  timestamp: number;
  passengerCount: number;
}

interface AlertItem {
  id: string;
  type: 'congestion' | 'capacity' | 'prediction';
  level: 'warning' | 'danger';
  message: string;
  areaId: string;
  timestamp: number;
}

interface WeatherInfo {
  temperature: number;
  condition: string;
  humidity: number;
}
```

### 4.3 预测数据接口
```typescript
interface PredictionDataResponse {
  prediction: PredictionPoint[];     // 预测数据点
  confidence: {
    upper: number[];
    lower: number[];
  };
  peakTime?: number;                  // 预测高峰时间
  peakCount?: number;                 // 预测高峰人数
}

interface PredictionPoint {
  timestamp: number;
  predictedCount: number;
}
```

## 5. 服务器架构图

```mermaid
graph TD
    subgraph "OpenResty 接入层"
        A["Nginx 配置\nnginx.conf"]
        B["Lua 处理脚本\ngateway.lua"]
        C["Redis 连接池"]
    end
    
    subgraph "Python 预测服务"
        D["调度器\nAPScheduler"]
        E["数据读取模块\nredis_reader.py"]
        F["预测算法\nholt_winters.py"]
        G["结果写入模块\nresult_writer.py"]
    end
    
    subgraph "数据层"
        H["Redis 实时计数器\npassenger:total"]
        I["Redis 区域计数\npassenger:area:*"]
        J["Redis 时间序列\npassenger:timeseries"]
        K["Redis 预测结果\npassenger:prediction"]
    end
    
    A --> B
    B --> C
    C --> H
    C --> I
    C --> J
    
    D --> E
    E --> J
    E --> H
    E --> F
    F --> G
    G --> K
```

## 6. 数据模型

### 6.1 Redis Key 设计
| Key 模式 | 类型 | 说明 |
|----------|------|------|
| passenger:total | string | 当前在园总人数 |
| passenger:area:{areaId} | hash | 各区域客流数据 |
| passenger:timeseries | sorted set | 时间序列数据（timestamp -> count） |
| passenger:prediction | hash | 预测结果 |
| passenger:records | list | 最新刷卡记录（环形缓冲区） |
| passenger:alerts | list | 预警信息 |

### 6.2 区域配置
```json
{
  "areas": [
    {
      "id": "main-entrance",
      "name": "主入口",
      "capacity": 5000,
      "warningThreshold": 0.7,
      "dangerThreshold": 0.9
    },
    {
      "id": "east-entrance",
      "name": "东门",
      "capacity": 3000,
      "warningThreshold": 0.7,
      "dangerThreshold": 0.9
    }
  ]
}
```
