import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../services/api'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Textarea from '../../components/ui/Textarea'
import StatusBadge from '../../components/ui/StatusBadge'
import ImageFrame from '../../components/ui/ImageFrame'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { ORDER_STATUS } from '../../utils/orderStatus'

// Temporary home page: checks the API connection and shows the UI components.
// The real home page (PDF pages 3–4) replaces this in Step 9.
function HomePage() {
  const [health, setHealth] = useState('loading') // 'loading' | 'ok' | error message

  useEffect(() => {
    document.title = 'Komşu · Groceries from the shop next door'

    api
      .get('/health')
      .then(() => setHealth('ok'))
      .catch((err) => setHealth(getErrorMessage(err)))
  }, [])

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <Card title="Server connection">
        {health === 'loading' && <Spinner label="Checking the API…" />}
        {health === 'ok' && (
          <p className="flex items-center gap-2 font-medium text-success">
            <span className="h-2.5 w-2.5 rounded-full bg-success" /> API connected
          </p>
        )}
        {health !== 'loading' && health !== 'ok' && (
          <p className="text-danger">API not connected: {health}</p>
        )}
      </Card>

      <Card title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Card>

      <Card title="Form fields">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" placeholder="Your name" />
          <Input label="Email" defaultValue="eyas@example" error="Enter a valid email address." />
          <Select label="District" defaultValue="Başakşehir">
            <option>Başakşehir</option>
            <option>Kadıköy</option>
          </Select>
          <Textarea label="Note" placeholder="e.g. Ring twice" rows={2} />
        </div>
      </Card>

      <Card title="Status badges">
        <div className="flex flex-wrap gap-2">
          {Object.keys(ORDER_STATUS).map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
      </Card>

      <Card title="Image frames">
        <div className="grid grid-cols-3 gap-3">
          <ImageFrame />
          <ImageFrame icon="store" />
          <ImageFrame src="/does-not-exist.jpg" alt="Broken on purpose" />
        </div>
      </Card>

      <EmptyState title="No active orders" text="Find a shop and fill your basket." />
    </div>
  )
}

export default HomePage
