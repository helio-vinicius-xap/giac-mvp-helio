import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Beaker,
  CheckCircle2,
  ClipboardList,
  FileText,
  FlaskConical,
  FlaskRound,
  Leaf,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Sprout,
  Trash2,
  TriangleAlert,
  Unlock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import {
  ROTULO_FREQUENCIA,
  calcularRegraRaizQuadrada,
  criarColheita,
  criarParametro,
  criarPlano,
  excluirColheita,
  excluirParametro,
  excluirPlano,
  liberarLote,
  listarColheitas,
  listarFornecedoresAC01,
  listarPA,
  listarParametros,
  listarPlanos,
  obterResumoDashboard,
  atualizarPlano,
  registrarLaudo,
  type FrequenciaPlano,
  type ParametroPlanoItem,
  type PlanoAmostragemItem,
  type ResumoDashboardPA,
} from '@/services/planoAmostragemService'
import { canEditPopStructure } from '@/lib/permissions'
import { PaAnexoPdfModal } from '@/components/pa/PaAnexoPdfModal'
import { PA_ANEXOS } from '@/components/pa/paAnexosData'
import type { UserProfile } from '@/types/agro'

// ============ Constantes de formulário ============

const FREQUENCIAS: FrequenciaPlano[] = ['por_lote', 'diaria', 'semanal', 'mensal']

const TIPOS_VINCULO = [
  { valor: 'MateriaPrima', rotulo: 'Matéria-prima (fornecedor homologado POP 01)' },
  { valor: 'Produto', rotulo: 'Produto produzido pela empresa' },
] as const

const TIPO_AMOSTRA_OPCOES = ['Simples', 'Composta', 'Testemunha'] as const

interface FornecedorPaasoMini {
  id: string
  nome_fantasia?: string
  razao_social?: string
  cnpj?: string
  status?: string
  resultado_qualificacao?: string
}

const PA_PLANOS_HEADER = 'Plano de Amostragem'

// ============ Componente raiz ============

export default function PlanoAmostragemPage() {
  const { toast } = useToast()
  const { user } = useAuth() as { user: UserProfile | null }
  const podeGerenciar = canEditPopStructure((user?.role || '') as string)
  const [tab, setTab] = useState('planos')
  const [carregando, setCarregando] = useState(true)
  const [planos, setPlanos] = useState<PlanoAmostragemItem[]>([])
  const [colheitas, setColheitas] = useState<any[]>([])
  const [fornecedores, setFornecedores] = useState<FornecedorPaasoMini[]>([])
  const [resumo, setResumo] = useState<ResumoDashboardPA | null>(null)
  const [secoes, setSecoes] = useState<any[]>([])
  const [matriz, setMatriz] = useState<any[]>([])
  const [grade, setGrade] = useState<any[]>([])
  const [sequenciamentos, setSequenciamentos] = useState<any[]>([])
  const [limpezas, setLimpezas] = useState<any[]>([])
  const [anexoAberto, setAnexoAberto] = useState<string | null>(null)

  const recarregar = useCallback(async () => {
    setCarregando(true)
    try {
      const [ps, cs, fs, rz, sc, mz, gd, sq, lz] = await Promise.all([
        listarPlanos(),
        listarColheitas(),
        listarFornecedoresAC01(),
        obterResumoDashboard().catch(() => null),
        listarPA('pa_secoes').catch(() => []),
        listarPA('pa_matriz_risco').catch(() => []),
        listarPA('pa_grade_sensibilidade').catch(() => []),
        listarPA('pa_sequenciamentos').catch(() => []),
        listarPA('pa_limpezas_linha').catch(() => []),
      ])
      setPlanos(ps)
      setColheitas(cs)
      setFornecedores(fs)
      setResumo(rz)
      setSecoes(sc)
      setMatriz(mz)
      setGrade(gd)
      setSequenciamentos(sq)
      setLimpezas(lz)
    } catch (e: any) {
      toast({
        title: 'Erro ao carregar o Plano de Amostragem',
        description: e?.message || 'Não foi possível carregar os dados do módulo.',
        variant: 'destructive',
      })
    } finally {
      setCarregando(true)
      setCarregando(false)
    }
  }, [toast])

  useEffect(() => {
    recarregar()
  }, [recarregar])

  return (
    <div className="space-y-6">
      {/* Cabeçalho do módulo */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-['Sora'] tracking-tight text-[#1B4332] flex items-center gap-2">
            <FlaskConical className="h-6 w-6 text-[#D9A404]" />
            {PA_PLANOS_HEADER}
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Monitoramento e verificação analítica do processo (IN 04/2007 — Manual TF-Autocontroles,
            Decreto 12.031/2024, IN 110/2020)
          </p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          {PA_ANEXOS.map((a) => (
            <Button
              key={a.id}
              variant="outline"
              size="sm"
              className="h-8 text-xs border-[#E2DCCF] text-[#2D6A4F] hover:bg-emerald-50 gap-1.5"
              onClick={() => setAnexoAberto(a.id)}
            >
              <FileText className="h-3.5 w-3.5" />
              {a.sigla}
            </Button>
          ))}
        </div>
      </div>

      <PaAnexoPdfModal
        open={!!anexoAberto}
        onOpenChange={(o) => !o && setAnexoAberto(null)}
        anexoId={anexoAberto || ''}
      />

      {carregando ? (
        <div className="flex items-center justify-center py-16 text-stone-500 gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#2D6A4F]" />
          Carregando o Plano de Amostragem...
        </div>
      ) : (
        <>
          {/* Indicadores (Anexo IV) */}
          {resumo && <ResumoIndicadores resumo={resumo} />}

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="bg-white border border-[#E2DCCF] p-1 flex flex-wrap h-auto gap-1">
              <TabsTrigger
                value="planos"
                className="text-xs data-[state=active]:bg-[#2D6A4F] data-[state=active]:text-white"
              >
                <ClipboardList className="h-3.5 w-3.5 mr-1 inline" />
                Planos e parâmetros
              </TabsTrigger>
              <TabsTrigger
                value="colheitas"
                className="text-xs data-[state=active]:bg-[#2D6A4F] data-[state=active]:text-white"
              >
                <Beaker className="h-3.5 w-3.5 mr-1 inline" />
                Colheitas e laudos
              </TabsTrigger>
              <TabsTrigger
                value="matriz"
                className="text-xs data-[state=active]:bg-[#2D6A4F] data-[state=active]:text-white"
              >
                <Activity className="h-3.5 w-3.5 mr-1 inline" />
                Matriz de risco
              </TabsTrigger>
              <TabsTrigger
                value="grade"
                className="text-xs data-[state=active]:bg-[#2D6A4F] data-[state=active]:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5 mr-1 inline" />
                Sensibilidade e linha
              </TabsTrigger>
              <TabsTrigger
                value="texto"
                className="text-xs data-[state=active]:bg-[#2D6A4F] data-[state=active]:text-white"
              >
                <FileText className="h-3.5 w-3.5 mr-1 inline" />
                Texto do plano
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {tab === 'planos' && (
            <AbaPlanos
              planos={planos}
              fornecedores={fornecedores}
              podeGerenciar={podeGerenciar}
              recarregar={recarregar}
              colheitas={colheitas}
            />
          )}
          {tab === 'colheitas' && (
            <AbaColheitas
              planos={planos}
              colheitas={colheitas}
              podeGerenciar={podeGerenciar}
              recarregar={recarregar}
            />
          )}
          {tab === 'matriz' && (
            <AbaMatriz
              matriz={matriz}
              grade={grade}
              sequenciamentos={sequenciamentos}
              limpezas={limpezas}
              secoes={secoes}
            />
          )}
          {tab === 'grade' && (
            <AbaGrade grade={grade} sequenciamentos={sequenciamentos} limpezas={limpezas} />
          )}
          {tab === 'texto' && <AbaTexto secoes={secoes} />}
        </>
      )}
    </div>
  )
}

// ============ Indicadores ============

function ResumoIndicadores({ resumo }: { resumo: ResumoDashboardPA }) {
  const itens = [
    {
      rotulo: 'Planos ativos',
      valor: resumo.planosAtivos,
      icone: ClipboardList,
      tom: 'text-[#2D6A4F]',
    },
    {
      rotulo: 'Colheitas (30 dias)',
      valor: resumo.colheitasExecutadas,
      icone: Beaker,
      tom: 'text-[#B8860B]',
    },
    {
      rotulo: 'Laudos avaliados',
      valor: resumo.laudosAvaliados,
      icone: FlaskRound,
      tom: 'text-[#2D6A4F]',
    },
    {
      rotulo: 'Conformidade',
      valor: `${resumo.conformidadeMatriz}%`,
      icone: CheckCircle2,
      tom: resumo.conformidadeMatriz >= 98 ? 'text-emerald-600' : 'text-amber-600',
    },
    {
      rotulo: 'Desvios abertos',
      valor: resumo.desviosAbertos,
      icone: TriangleAlert,
      tom: resumo.desviosAbertos > 0 ? 'text-red-600' : 'text-stone-500',
    },
    {
      rotulo: 'Lotes bloqueados',
      valor: resumo.lotesBloqueados,
      icone: Lock,
      tom: resumo.lotesBloqueados > 0 ? 'text-red-600' : 'text-stone-500',
    },
  ]
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {itens.map((i) => (
        <Card key={i.rotulo} className="border-[#E2DCCF] shadow-xs">
          <CardContent className="p-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-stone-500 font-semibold">
              <i.icone className="h-3.5 w-3.5" />
              {i.rotulo}
            </div>
            <p className={cn('text-xl font-bold font-["Sora"] mt-1', i.tom)}>{i.valor}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ============ Aba Planos ============

function AbaPlanos({
  planos,
  fornecedores,
  podeGerenciar,
  recarregar,
  colheitas,
}: {
  planos: PlanoAmostragemItem[]
  fornecedores: FornecedorPaasoMini[]
  podeGerenciar: boolean
  recarregar: () => Promise<void>
  colheitas: any[]
}) {
  const { toast } = useToast()
  const [planoEditando, setPlanoEditando] = useState<PlanoAmostragemItem | null>(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [parametrosDe, setParametrosDe] = useState<PlanoAmostragemItem | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-xs text-stone-600">
          Planos vinculados a matérias-primas de fornecedores homologados (POP 01) e a produtos
          fabricados. Cada plano gera rotina no cronograma (PA-01) e rege as colheitas.
        </p>
        {podeGerenciar && (
          <Button
            size="sm"
            className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs gap-1.5"
            onClick={() => {
              setPlanoEditando(null)
              setModalAberto(true)
            }}
          >
            <Plus className="h-4 w-4" /> Novo plano
          </Button>
        )}
      </div>

      {planos.length === 0 ? (
        <Card className="border-[#E2DCCF] border-dashed">
          <CardContent className="p-8 text-center text-sm text-stone-500">
            <Sprout className="h-8 w-8 mx-auto text-[#D9A404] mb-2" />
            Nenhum plano de amostragem cadastrado ainda. Crie o primeiro plano vinculando uma
            matéria-prima ou produto.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {planos.map((plano) => {
            const nColheitas = colheitas.filter((c) => c.plano_id === plano.id).length
            return (
              <Card key={plano.id} className="border-[#E2DCCF] shadow-xs">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-sm font-bold text-[#1B4332] truncate flex items-center gap-1.5">
                        {plano.vinculo_tipo === 'MateriaPrima' ? (
                          <Leaf className="h-4 w-4 text-[#2D6A4F] shrink-0" />
                        ) : (
                          <FlaskRound className="h-4 w-4 text-[#B8860B] shrink-0" />
                        )}
                        {plano.codigo} — {plano.nome}
                      </CardTitle>
                      <p className="text-[11px] text-stone-600 mt-0.5">
                        {plano.vinculo_tipo === 'MateriaPrima'
                          ? `MP: ${plano.materia_prima_nome || '—'}${plano.fornecedor_nome ? ` • Fornecedor: ${plano.fornecedor_nome}` : ''}`
                          : `Produto: ${plano.produto_nome || '—'}`}
                      </p>
                    </div>
                    <Badge
                      className={cn(
                        'text-[10px] shrink-0',
                        plano.is_ativo !== false
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-200 text-stone-600',
                      )}
                    >
                      {plano.is_ativo !== false ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge
                      variant="outline"
                      className="text-[10px] border-[#E2DCCF] text-stone-700"
                    >
                      {ROTULO_FREQUENCIA[plano.frequencia]}
                    </Badge>
                    {plano.regra_coleta && (
                      <Badge
                        variant="outline"
                        className="text-[10px] border-[#E2DCCF] text-stone-700"
                      >
                        {plano.regra_coleta}
                      </Badge>
                    )}
                    {plano.tamanho_amostra ? (
                      <Badge
                        variant="outline"
                        className="text-[10px] border-[#E2DCCF] text-stone-700"
                      >
                        Amostra: {plano.tamanho_amostra}
                      </Badge>
                    ) : null}
                    <Badge
                      variant="outline"
                      className="text-[10px] border-[#E2DCCF] text-stone-700"
                    >
                      Colheitas: {nColheitas}
                    </Badge>
                  </div>
                  {plano.observacoes && (
                    <p className="text-[11px] text-stone-500 line-clamp-2">{plano.observacoes}</p>
                  )}
                  <div className="flex gap-2 pt-1 flex-wrap">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-[11px] border-[#E2DCCF] text-[#2D6A4F] hover:bg-emerald-50"
                      onClick={() => setParametrosDe(plano)}
                    >
                      Parâmetros
                    </Button>
                    {podeGerenciar && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-[11px] border-[#E2DCCF] text-stone-700"
                          onClick={() => {
                            setPlanoEditando(plano)
                            setModalAberto(true)
                          }}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-[11px] border-red-200 text-red-700 hover:bg-red-50"
                          onClick={async () => {
                            if (
                              !confirm(
                                `Excluir o plano ${plano.codigo}? Esta ação não pode ser desfeita.`,
                              )
                            )
                              return
                            try {
                              await excluirPlano(plano.id!)
                              toast({ title: 'Plano excluído' })
                              await recarregar()
                            } catch (e: any) {
                              toast({
                                title: 'Erro ao excluir',
                                description: e?.message,
                                variant: 'destructive',
                              })
                            }
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {modalAberto && (
        <PlanoFormModal
          plano={planoEditando}
          fornecedores={fornecedores}
          podeGerenciar={podeGerenciar}
          onClose={() => setModalAberto(false)}
          onSaved={async () => {
            setModalAberto(false)
            await recarregar()
          }}
        />
      )}

      {parametrosDe && (
        <ParametrosModal
          plano={parametrosDe}
          podeGerenciar={podeGerenciar}
          onClose={() => setParametrosDe(null)}
        />
      )}
    </div>
  )
}

// ============ Modal de plano (criar/editar) ============

function PlanoFormModal({
  plano,
  fornecedores,
  podeGerenciar,
  onClose,
  onSaved,
}: {
  plano: PlanoAmostragemItem | null
  fornecedores: FornecedorPaasoMini[]
  podeGerenciar: boolean
  onClose: () => void
  onSaved: () => Promise<void>
}) {
  const { toast } = useToast()
  const [salvando, setSalvando] = useState(false)
  const [vinculoTipo, setVinculoTipo] = useState<'MateriaPrima' | 'Produto'>(
    plano?.vinculo_tipo || 'MateriaPrima',
  )
  const [codigo, setCodigo] = useState(plano?.codigo || '')
  const [nome, setNome] = useState(plano?.nome || '')
  const [mpNome, setMpNome] = useState(plano?.materia_prima_nome || '')
  const [fornecedorId, setFornecedorId] = useState(plano?.fornecedor_id || '')
  const [produtoNome, setProdutoNome] = useState(plano?.produto_nome || '')
  const [frequencia, setFrequencia] = useState<FrequenciaPlano>(plano?.frequencia || 'por_lote')
  const [totalSacos, setTotalSacos] = useState('')
  const [pontoColeta, setPontoColeta] = useState(plano?.ponto_coleta || '')
  const [tipoAmostra, setTipoAmostra] = useState<string>(plano?.tipo_amostra || 'Composta')
  const [conservacao, setConservacao] = useState(plano?.conservacao || 'Ambiente, protegida da luz')
  const [prazoAnalise, setPrazoAnalise] = useState(plano?.prazo_analise || '')
  const [observacoes, setObservacoes] = useState(plano?.observacoes || '')
  const [ativo, setAtivo] = useState(plano ? plano.is_ativo !== false : true)

  const amostraSqrt = useMemo(
    () => calcularRegraRaizQuadrada(Number(totalSacos) || 0),
    [totalSacos],
  )

  const fornecedoresFiltrados = useMemo(
    () => fornecedores.filter((f) => (f.status || '').toLowerCase().includes('qualificado')),
    [fornecedores],
  )

  const salvar = async () => {
    if (!codigo.trim() || !nome.trim()) {
      toast({ title: 'Preencha o código e o nome do plano', variant: 'destructive' })
      return
    }
    if (vinculoTipo === 'MateriaPrima' && !mpNome.trim()) {
      toast({ title: 'Informe a matéria-prima do plano', variant: 'destructive' })
      return
    }
    if (vinculoTipo === 'Produto' && !produtoNome.trim()) {
      toast({ title: 'Informe o produto do plano', variant: 'destructive' })
      return
    }
    setSalvando(true)
    try {
      const fornecedorSel = fornecedores.find((f) => f.id === fornecedorId)
      const data: Partial<PlanoAmostragemItem> = {
        codigo: codigo.trim(),
        nome: nome.trim(),
        vinculo_tipo: vinculoTipo,
        materia_prima_nome: vinculoTipo === 'MateriaPrima' ? mpNome.trim() : '',
        fornecedor_id: vinculoTipo === 'MateriaPrima' ? fornecedorId || '' : '',
        fornecedor_nome:
          vinculoTipo === 'MateriaPrima'
            ? fornecedorSel?.nome_fantasia || fornecedorSel?.razao_social || ''
            : '',
        produto_nome: vinculoTipo === 'Produto' ? produtoNome.trim() : '',
        frequencia,
        regra_coleta: totalSacos ? `√N sacas (N=${totalSacos}) → ${amostraSqrt} incrementos` : '',
        tamanho_amostra: amostraSqrt || undefined,
        ponto_coleta: pontoColeta.trim(),
        tipo_amostra: tipoAmostra as any,
        conservacao: conservacao.trim(),
        prazo_analise: prazoAnalise.trim(),
        observacoes: observacoes.trim(),
        is_ativo: ativo,
      }
      if (plano?.id) {
        await atualizarPlano(plano.id, data)
        toast({ title: 'Plano atualizado' })
      } else {
        await criarPlano(data)
        toast({ title: 'Plano criado', description: 'Rotina gerada no cronograma (PA-01).' })
      }
      await onSaved()
    } catch (e: any) {
      toast({ title: 'Erro ao salvar o plano', description: e?.message, variant: 'destructive' })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF7EF] border-[#E2DCCF]">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-[#2D6A4F] font-['Sora']">
            {plano ? `Editar plano ${plano.codigo}` : 'Novo plano de amostragem'}
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-600">
            Vincule o plano a uma matéria-prima de fornecedor homologado (POP 01) ou a um produto
            fabricado; defina frequência e regra de amostragem (√N).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="pa-codigo" className="text-xs font-semibold text-stone-700">
                Código do plano *
              </Label>
              <Input
                id="pa-codigo"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                placeholder="Ex.: PA-001"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pa-nome" className="text-xs font-semibold text-stone-700">
                Nome do plano *
              </Label>
              <Input
                id="pa-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Milho — micotoxinas (fornecedor homologado)"
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-stone-700">Vínculo *</Label>
            <Tabs
              value={vinculoTipo}
              onValueChange={(v) => setVinculoTipo(v as 'MateriaPrima' | 'Produto')}
            >
              <TabsList className="bg-white border border-[#E2DCCF] w-full">
                {TIPOS_VINCULO.map((t) => (
                  <TabsTrigger key={t.valor} value={t.valor} className="text-xs flex-1">
                    {t.rotulo.split(' (')[0]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {vinculoTipo === 'MateriaPrima' ? (
            <div className="space-y-3 rounded-lg border border-[#E2DCCF] bg-white p-3">
              <div className="space-y-1">
                <Label htmlFor="pa-mp" className="text-xs font-semibold text-stone-700">
                  Matéria-prima *
                </Label>
                <Input
                  id="pa-mp"
                  value={mpNome}
                  onChange={(e) => setMpNome(e.target.value)}
                  placeholder="Ex.: Milho moído"
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pa-fornecedor" className="text-xs font-semibold text-stone-700">
                  Fornecedor homologado (POP 01)
                </Label>
                <Select value={fornecedorId || undefined} onValueChange={(v) => setFornecedorId(v)}>
                  <SelectTrigger id="pa-fornecedor" className="h-9 text-xs">
                    <SelectValue placeholder="Selecione o fornecedor qualificado" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {fornecedoresFiltrados.length === 0 && (
                      <div className="px-3 py-2 text-xs text-stone-500">
                        Nenhum fornecedor qualificado no POP 01/PAASO.
                      </div>
                    )}
                    {fornecedoresFiltrados.map((f) => (
                      <SelectItem key={f.id} value={f.id} className="text-xs">
                        {f.nome_fantasia || f.razao_social} {f.cnpj ? `— ${f.cnpj}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-stone-500">
                  Apenas fornecedores com qualificação válida no Auto Controle 01 são listados.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-1 rounded-lg border border-[#E2DCCF] bg-white p-3">
              <Label htmlFor="pa-produto" className="text-xs font-semibold text-stone-700">
                Produto produzido pela empresa *
              </Label>
              <Input
                id="pa-produto"
                value={produtoNome}
                onChange={(e) => setProdutoNome(e.target.value)}
                placeholder="Ex.: Ração desmame — batida 10 t"
                className="h-9 text-xs"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="pa-freq" className="text-xs font-semibold text-stone-700">
                Frequência de coleta
              </Label>
              <Select value={frequencia} onValueChange={(v) => setFrequencia(v as FrequenciaPlano)}>
                <SelectTrigger id="pa-freq" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCIAS.map((f) => (
                    <SelectItem key={f} value={f} className="text-xs">
                      {ROTULO_FREQUENCIA[f]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="pa-sacos" className="text-xs font-semibold text-stone-700">
                Total de sacas do lote (regra √N)
              </Label>
              <Input
                id="pa-sacos"
                type="number"
                inputMode="numeric"
                min={0}
                value={totalSacos}
                onChange={(e) => setTotalSacos(e.target.value)}
                placeholder="Ex.: 400"
                className="h-9 text-xs"
              />
              {amostraSqrt > 0 && (
                <p className="text-[10px] text-[#2D6A4F] font-semibold">
                  √{totalSacos} = {amostraSqrt} incrementos de amostra
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="pa-ponto" className="text-xs font-semibold text-stone-700">
                Ponto de colheita
              </Label>
              <Input
                id="pa-ponto"
                value={pontoColeta}
                onChange={(e) => setPontoColeta(e.target.value)}
                placeholder="Ex.: E2 — Inspeção de MP / silo 3"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pa-tipo-amostra" className="text-xs font-semibold text-stone-700">
                Tipo de amostra
              </Label>
              <Select value={tipoAmostra} onValueChange={setTipoAmostra}>
                <SelectTrigger id="pa-tipo-amostra" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIPO_AMOSTRA_OPCOES.map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="pa-conserv" className="text-xs font-semibold text-stone-700">
                Conservação
              </Label>
              <Input
                id="pa-conserv"
                value={conservacao}
                onChange={(e) => setConservacao(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pa-prazo" className="text-xs font-semibold text-stone-700">
                Prazo de análise
              </Label>
              <Input
                id="pa-prazo"
                value={prazoAnalise}
                onChange={(e) => setPrazoAnalise(e.target.value)}
                placeholder="Ex.: 7 dias"
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="pa-obs" className="text-xs font-semibold text-stone-700">
              Observações
            </Label>
            <Textarea
              id="pa-obs"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="text-xs min-h-[60px]"
            />
          </div>

          {podeGerenciar && (
            <div className="flex items-center gap-2">
              <Switch id="pa-ativo" checked={ativo} onCheckedChange={setAtivo} />
              <Label htmlFor="pa-ativo" className="text-xs text-stone-700">
                Plano ativo
              </Label>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs">
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={salvando}
            onClick={salvar}
            className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs gap-1.5"
          >
            {salvando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {plano ? 'Salvar alterações' : 'Criar plano'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ Modal de parâmetros do plano ============

function ParametrosModal({
  plano,
  podeGerenciar,
  onClose,
}: {
  plano: PlanoAmostragemItem
  podeGerenciar: boolean
  onClose: () => void
}) {
  const { toast } = useToast()
  const [parametros, setParametros] = useState<ParametroPlanoItem[]>([])
  const [carregando, setCarregando] = useState(true)
  const [novo, setNovo] = useState<Partial<ParametroPlanoItem>>({
    nome: '',
    unidade: '',
    limite_max: '',
    metodo_analise: '',
    norma_referencia: '',
  })
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(async () => {
    setCarregando(true)
    try {
      setParametros(await listarParametros(plano.id!))
    } catch (e: any) {
      toast({
        title: 'Erro ao carregar parâmetros',
        description: e?.message,
        variant: 'destructive',
      })
    } finally {
      setCarregando(false)
    }
  }, [plano.id, toast])

  useEffect(() => {
    carregar()
  }, [carregar])

  const adicionar = async () => {
    if (!novo.nome?.trim()) {
      toast({ title: 'Informe o nome do parâmetro', variant: 'destructive' })
      return
    }
    setSalvando(true)
    try {
      await criarParametro({ ...novo, plano_id: plano.id!, ordem: parametros.length + 1 })
      setNovo({ nome: '', unidade: '', limite_max: '', metodo_analise: '', norma_referencia: '' })
      await carregar()
      toast({ title: 'Parâmetro adicionado' })
    } catch (e: any) {
      toast({ title: 'Erro ao salvar parâmetro', description: e?.message, variant: 'destructive' })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto bg-[#FAF7EF] border-[#E2DCCF]">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold text-[#2D6A4F] font-['Sora']">
            Parâmetros e limites — {plano.codigo}
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-600">
            Critérios de aceitação do laudo: resultado fora do limite gera Não Conformidade e
            bloqueio do lote.
          </DialogDescription>
        </DialogHeader>

        {carregando ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-4 w-4 animate-spin text-[#2D6A4F]" />
          </div>
        ) : (
          <div className="space-y-3">
            {parametros.length === 0 && (
              <p className="text-xs text-stone-500 text-center py-2">
                Nenhum parâmetro definido para este plano.
              </p>
            )}
            {parametros.length > 0 && (
              <div className="rounded-lg border border-[#E2DCCF] overflow-hidden">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="bg-[#2D6A4F] text-white">
                      <th className="p-2 text-left font-semibold">Parâmetro</th>
                      <th className="p-2 text-left font-semibold">Limite</th>
                      <th className="p-2 text-left font-semibold">Método / norma</th>
                      {podeGerenciar && <th className="p-2 w-8" />}
                    </tr>
                  </thead>
                  <tbody>
                    {parametros.map((p) => (
                      <tr key={p.id} className="border-t border-[#E2DCCF] bg-white">
                        <td className="p-2 font-medium text-stone-800">
                          {p.nome}
                          {p.unidade ? ` (${p.unidade})` : ''}
                        </td>
                        <td className="p-2 text-stone-700">
                          {p.limite_min ? `≥ ${p.limite_min}` : ''}
                          {p.limite_min && p.limite_max ? ' e ' : ''}
                          {p.limite_max ? `≤ ${p.limite_max}` : ''}
                          {p.limite_texto || (!p.limite_min && !p.limite_max)
                            ? p.limite_texto || '—'
                            : ''}
                        </td>
                        <td className="p-2 text-stone-600">
                          {p.metodo_analise || '—'}
                          {p.norma_referencia ? ` • ${p.norma_referencia}` : ''}
                        </td>
                        {podeGerenciar && (
                          <td className="p-2">
                            <button
                              type="button"
                              aria-label={`Excluir parâmetro ${p.nome}`}
                              className="text-red-600 hover:text-red-800"
                              onClick={async () => {
                                try {
                                  await excluirParametro(p.id!)
                                  await carregar()
                                } catch (e: any) {
                                  toast({
                                    title: 'Erro ao excluir',
                                    description: e?.message,
                                    variant: 'destructive',
                                  })
                                }
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {podeGerenciar && (
              <div className="rounded-lg border border-[#E2DCCF] bg-white p-3 space-y-2">
                <p className="text-[11px] font-bold text-[#2D6A4F] uppercase tracking-wide">
                  Adicionar parâmetro
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    aria-label="Nome do parâmetro"
                    value={novo.nome || ''}
                    onChange={(e) => setNovo({ ...novo, nome: e.target.value })}
                    placeholder="Parâmetro (ex.: Aflatoxina B1)"
                    className="h-8 text-xs col-span-2"
                  />
                  <Input
                    aria-label="Unidade"
                    value={novo.unidade || ''}
                    onChange={(e) => setNovo({ ...novo, unidade: e.target.value })}
                    placeholder="Unidade (ppb)"
                    className="h-8 text-xs"
                  />
                  <Input
                    aria-label="Limite máximo"
                    value={novo.limite_max || ''}
                    onChange={(e) => setNovo({ ...novo, limite_max: e.target.value })}
                    placeholder="Limite máximo"
                    className="h-8 text-xs"
                  />
                  <Input
                    aria-label="Método de análise"
                    value={novo.metodo_analise || ''}
                    onChange={(e) => setNovo({ ...novo, metodo_analise: e.target.value })}
                    placeholder="Método (ex.: CLAE)"
                    className="h-8 text-xs"
                  />
                  <Input
                    aria-label="Norma de referência"
                    value={novo.norma_referencia || ''}
                    onChange={(e) => setNovo({ ...novo, norma_referencia: e.target.value })}
                    placeholder="Norma (ex.: IN 110/2020)"
                    className="h-8 text-xs"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  disabled={salvando}
                  onClick={adicionar}
                  className="bg-[#D9A404] hover:bg-[#B8860B] text-[#1B4332] text-xs gap-1.5 w-full"
                >
                  {salvando ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  Adicionar parâmetro
                </Button>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs">
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ Aba Colheitas e laudos ============

function AbaColheitas({
  planos,
  colheitas,
  podeGerenciar,
  recarregar,
}: {
  planos: PlanoAmostragemItem[]
  colheitas: any[]
  podeGerenciar: boolean
  recarregar: () => Promise<void>
}) {
  const { toast } = useToast()
  const [modalColheita, setModalColheita] = useState(false)
  const [modalLaudo, setModalLaudo] = useState<any | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-xs text-stone-600">
          Ficha de colheita com cadeia de custódia (Anexo V) e laudo com avaliação crítica. Laudo
          reprovado abre Não Conformidade e bloqueia o lote na Rastreabilidade.
        </p>
        {podeGerenciar && planos.length > 0 && (
          <Button
            size="sm"
            className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs gap-1.5"
            onClick={() => setModalColheita(true)}
          >
            <Plus className="h-4 w-4" /> Registrar colheita
          </Button>
        )}
      </div>

      {planos.length === 0 && (
        <Card className="border-amber-300 bg-amber-50">
          <CardContent className="p-4 text-xs text-amber-800">
            Cadastre primeiro um plano de amostragem na aba "Planos e parâmetros" para poder
            registrar colheitas.
          </CardContent>
        </Card>
      )}

      {colheitas.length === 0 && planos.length > 0 ? (
        <Card className="border-[#E2DCCF] border-dashed">
          <CardContent className="p-8 text-center text-sm text-stone-500">
            <Beaker className="h-8 w-8 mx-auto text-[#D9A404] mb-2" />
            Nenhuma colheita registrada.
          </CardContent>
        </Card>
      ) : (
        colheitas.length > 0 && (
          <div className="space-y-3">
            {colheitas.map((c) => {
              const plano = planos.find((p) => p.id === (c.plano_id || c.plano))
              const laudo = c.laudo || null
              const reprovado = laudo?.conclusao === 'Não conforme'
              return (
                <Card
                  key={c.id}
                  className={cn(
                    'border shadow-xs',
                    reprovado && c.lote_bloqueado
                      ? 'border-red-300 bg-red-50/50'
                      : 'border-[#E2DCCF]',
                  )}
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#1B4332]">
                          {c.numero || c.id} — {c.produto || '—'}
                        </p>
                        <p className="text-[11px] text-stone-600">
                          {plano ? `${plano.codigo} — ${plano.nome}` : 'Plano removido'} •{' '}
                          {c.data_colheita
                            ? new Date(c.data_colheita).toLocaleDateString('pt-BR')
                            : '—'}
                          {c.lote_interno ? ` • Lote: ${c.lote_interno}` : ''}
                          {c.lote_fornecedor ? ` • Lote fornecedor: ${c.lote_fornecedor}` : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge className="bg-stone-200 text-stone-700 text-[10px]">
                          {c.status || 'Colhida'}
                        </Badge>
                        {c.lote_bloqueado && (
                          <Badge className="bg-red-600 text-white text-[10px] gap-1">
                            <Lock className="h-3 w-3" /> Lote bloqueado
                          </Badge>
                        )}
                        {laudo && (
                          <Badge
                            className={cn(
                              'text-[10px]',
                              reprovado
                                ? 'bg-red-100 text-red-800'
                                : 'bg-emerald-100 text-emerald-800',
                            )}
                          >
                            {laudo.conclusao}
                          </Badge>
                        )}
                        {c.desvio_concluido && (
                          <Badge className="bg-emerald-600 text-white text-[10px]">
                            Desvio concluído
                          </Badge>
                        )}
                      </div>
                    </div>
                    {laudo && (
                      <div className="rounded-lg bg-white border border-[#E2DCCF] p-2.5 text-[11px] text-stone-700 space-y-0.5">
                        <p>
                          <strong>Laudo {laudo.numero_laudo}</strong> — {laudo.laboratorio} •{' '}
                          {laudo.parametro}: {laudo.resultado} (limite {laudo.limite})
                        </p>
                        {laudo.acao_produto || laudo.acao_processo ? (
                          <p>
                            <strong>Ações:</strong> produto — {laudo.acao_produto || '—'}; processo
                            — {laudo.acao_processo || '—'}
                          </p>
                        ) : null}
                      </div>
                    )}
                    <div className="flex gap-2 flex-wrap pt-1">
                      {podeGerenciar && !laudo && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-[11px] border-[#2D6A4F] text-[#2D6A4F] hover:bg-emerald-50"
                          onClick={() => setModalLaudo(c)}
                        >
                          <FlaskConical className="h-3 w-3" /> Avaliar laudo
                        </Button>
                      )}
                      {podeGerenciar && reprovado && c.lote_bloqueado && !c.desvio_concluido && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-[11px] border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                          onClick={async () => {
                            try {
                              await liberarLote(c.id)
                              toast({ title: 'Lote liberado na Rastreabilidade' })
                              await recarregar()
                            } catch (e: any) {
                              toast({
                                title: 'Erro ao liberar lote',
                                description: e?.message,
                                variant: 'destructive',
                              })
                            }
                          }}
                        >
                          <Unlock className="h-3 w-3" /> Liberar lote
                        </Button>
                      )}
                      {podeGerenciar && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-[11px] border-red-200 text-red-700 hover:bg-red-50"
                          onClick={async () => {
                            if (!confirm('Excluir esta colheita?')) return
                            try {
                              await excluirColheita(c.id)
                              toast({ title: 'Colheita excluída' })
                              await recarregar()
                            } catch (e: any) {
                              toast({
                                title: 'Erro ao excluir',
                                description: e?.message,
                                variant: 'destructive',
                              })
                            }
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )
      )}

      {modalColheita && (
        <ColheitaFormModal
          planos={planos}
          onClose={() => setModalColheita(false)}
          onSaved={async () => {
            setModalColheita(false)
            await recarregar()
          }}
        />
      )}
      {modalLaudo && (
        <LaudoModal
          colheita={modalLaudo}
          onClose={() => setModalLaudo(null)}
          onSaved={async () => {
            setModalLaudo(null)
            await recarregar()
          }}
        />
      )}
    </div>
  )
}

// ============ Modal de colheita (Anexo V) ============

function ColheitaFormModal({
  planos,
  onClose,
  onSaved,
}: {
  planos: PlanoAmostragemItem[]
  onClose: () => void
  onSaved: () => Promise<void>
}) {
  const { toast } = useToast()
  const { user } = useAuth() as { user: UserProfile | null }
  const [salvando, setSalvando] = useState(false)
  const [planoId, setPlanoId] = useState(planos[0]?.id || '')
  const [dataColheita, setDataColheita] = useState(new Date().toISOString().split('T')[0])
  const [hora, setHora] = useState(new Date().toTimeString().slice(0, 5))
  const [turno, setTurno] = useState('Manhã')
  const [loteInterno, setLoteInterno] = useState('')
  const [loteFornecedor, setLoteFornecedor] = useState('')
  const [ponto, setPonto] = useState('')
  const [incrementos, setIncrementos] = useState('')
  const [tipoAmostra, setTipoAmostra] = useState('Composta')
  const [responsavel, setResponsavel] = useState(user?.name || '')
  const [observacoes, setObservacoes] = useState('')

  const planoSel = planos.find((p) => p.id === planoId)
  const amostraSqrt = useMemo(
    () => calcularRegraRaizQuadrada(Number(incrementos) || 0),
    [incrementos],
  )

  const salvar = async () => {
    if (!planoId) {
      toast({ title: 'Selecione o plano de amostragem', variant: 'destructive' })
      return
    }
    setSalvando(true)
    try {
      const ano = new Date().getFullYear()
      const numero = `PA-${ano}-${String(Date.now()).slice(-6)}`
      await criarColheita({
        plano_id: planoId,
        numero,
        produto:
          planoSel?.vinculo_tipo === 'Produto'
            ? planoSel?.produto_nome || ''
            : planoSel?.materia_prima_nome || '',
        data_colheita: dataColheita,
        hora,
        turno,
        lote_interno: loteInterno.trim(),
        lote_fornecedor: loteFornecedor.trim(),
        ponto_coleta: ponto.trim() || planoSel?.ponto_coleta || '',
        incrementos: amostraSqrt || planoSel?.tamanho_amostra || 0,
        tipo_amostra: tipoAmostra,
        responsavel: responsavel.trim(),
        observacoes: observacoes.trim(),
        status: 'Colhida',
      })
      toast({ title: 'Colheita registrada', description: `Ficha ${numero} criada (Anexo V).` })
      await onSaved()
    } catch (e: any) {
      toast({
        title: 'Erro ao registrar colheita',
        description: e?.message,
        variant: 'destructive',
      })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto bg-[#FAF7EF] border-[#E2DCCF]">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold text-[#2D6A4F] font-['Sora']">
            Ficha de colheita e cadeia de custódia (Anexo V)
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-600">
            Registre a colheita da amostra vinculada a um plano; o laudo é avaliado depois, com
            avaliação crítica.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="col-plano" className="text-xs font-semibold text-stone-700">
              Plano de amostragem *
            </Label>
            <Select value={planoId || undefined} onValueChange={setPlanoId}>
              <SelectTrigger id="col-plano" className="h-9 text-xs">
                <SelectValue placeholder="Selecione o plano" />
              </SelectTrigger>
              <SelectContent>
                {planos.map((p) => (
                  <SelectItem key={p.id} value={p.id!} className="text-xs">
                    {p.codigo} — {p.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor="col-data" className="text-xs font-semibold text-stone-700">
                Data
              </Label>
              <Input
                id="col-data"
                type="date"
                value={dataColheita}
                onChange={(e) => setDataColheita(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="col-hora" className="text-xs font-semibold text-stone-700">
                Hora
              </Label>
              <Input
                id="col-hora"
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="col-turno" className="text-xs font-semibold text-stone-700">
                Turno
              </Label>
              <Select value={turno} onValueChange={setTurno}>
                <SelectTrigger id="col-turno" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['Manhã', 'Tarde', 'Noite'].map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="col-lote-int" className="text-xs font-semibold text-stone-700">
                Lote interno (bloqueia na Rastreabilidade se reprovado)
              </Label>
              <Input
                id="col-lote-int"
                value={loteInterno}
                onChange={(e) => setLoteInterno(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="col-lote-forn" className="text-xs font-semibold text-stone-700">
                Lote do fornecedor
              </Label>
              <Input
                id="col-lote-forn"
                value={loteFornecedor}
                onChange={(e) => setLoteFornecedor(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="col-ponto" className="text-xs font-semibold text-stone-700">
                Ponto de colheita
              </Label>
              <Input
                id="col-ponto"
                value={ponto}
                onChange={(e) => setPonto(e.target.value)}
                placeholder={planoSel?.ponto_coleta || 'Ex.: E2 — silo 3'}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="col-incr" className="text-xs font-semibold text-stone-700">
                Nº de incrementos (√N)
              </Label>
              <Input
                id="col-incr"
                type="number"
                inputMode="numeric"
                min={0}
                value={incrementos}
                onChange={(e) => setIncrementos(e.target.value)}
                placeholder={
                  planoSel?.tamanho_amostra ? String(planoSel.tamanho_amostra) : 'Ex.: 20'
                }
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="col-tipo" className="text-xs font-semibold text-stone-700">
                Tipo de amostra
              </Label>
              <Select value={tipoAmostra} onValueChange={setTipoAmostra}>
                <SelectTrigger id="col-tipo" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['Simples', 'Composta', 'Testemunha'].map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="col-resp" className="text-xs font-semibold text-stone-700">
                Responsável pela colheita
              </Label>
              <Input
                id="col-resp"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="col-obs" className="text-xs font-semibold text-stone-700">
              Observações da colheita / custódia
            </Label>
            <Textarea
              id="col-obs"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Ex.: homogeneização e quarteamento; lacre nº 123; transporte refrigerado."
              className="text-xs min-h-[60px]"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs">
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={salvando}
            onClick={salvar}
            className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs gap-1.5"
          >
            {salvando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Registrar colheita
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ Modal de laudo (avaliação crítica) ============

function LaudoModal({
  colheita,
  onClose,
  onSaved,
}: {
  colheita: any
  onClose: () => void
  onSaved: () => Promise<void>
}) {
  const { toast } = useToast()
  const { user } = useAuth() as { user: UserProfile | null }
  const [salvando, setSalvando] = useState(false)
  const [form, setForm] = useState({
    numero_laudo: '',
    laboratorio: '',
    parametro: '',
    metodo: '',
    resultado: '',
    limite: '',
    conclusao: 'Conforme' as 'Conforme' | 'Não conforme',
    classificacao_desvio: '' as 'Crítico' | 'Maior' | 'Menor' | '',
    acao_produto: '',
    acao_processo: '',
    medida_preventiva: '',
    prazo: '',
    responsavel_avaliacao: user?.name || '',
    aprovacao_rt: '',
    data_avaliacao: new Date().toISOString().split('T')[0],
  })

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const salvar = async () => {
    if (!form.numero_laudo.trim() || !form.parametro.trim() || !form.resultado.trim()) {
      toast({
        title: 'Preencha nº do laudo, parâmetro e resultado',
        variant: 'destructive',
      })
      return
    }
    if (form.conclusao === 'Não conforme' && !form.classificacao_desvio) {
      toast({ title: 'Classifique o desvio (Crítico, Maior ou Menor)', variant: 'destructive' })
      return
    }
    setSalvando(true)
    try {
      await registrarLaudo(colheita, form)
      toast({
        title: 'Laudo avaliado',
        description:
          form.conclusao === 'Não conforme'
            ? 'Não Conformidade aberta e lote bloqueado na Rastreabilidade.'
            : 'Lote liberado; avaliação registrada.',
      })
      await onSaved()
    } catch (e: any) {
      toast({ title: 'Erro ao registrar laudo', description: e?.message, variant: 'destructive' })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF7EF] border-[#E2DCCF]">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold text-[#2D6A4F] font-['Sora']">
            Laudo e avaliação crítica — {colheita.numero || colheita.id}
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-600">
            Resultado não conforme abre Não Conformidade e bloqueia o lote na Rastreabilidade.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ld-num" className="text-xs font-semibold text-stone-700">
                Nº do laudo *
              </Label>
              <Input
                id="ld-num"
                value={form.numero_laudo}
                onChange={(e) => set('numero_laudo', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ld-lab" className="text-xs font-semibold text-stone-700">
                Laboratório
              </Label>
              <Input
                id="ld-lab"
                value={form.laboratorio}
                onChange={(e) => set('laboratorio', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ld-param" className="text-xs font-semibold text-stone-700">
                Parâmetro *
              </Label>
              <Input
                id="ld-param"
                value={form.parametro}
                onChange={(e) => set('parametro', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ld-metodo" className="text-xs font-semibold text-stone-700">
                Método analítico
              </Label>
              <Input
                id="ld-metodo"
                value={form.metodo}
                onChange={(e) => set('metodo', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ld-resultado" className="text-xs font-semibold text-stone-700">
                Resultado *
              </Label>
              <Input
                id="ld-resultado"
                value={form.resultado}
                onChange={(e) => set('resultado', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ld-limite" className="text-xs font-semibold text-stone-700">
                Limite do plano
              </Label>
              <Input
                id="ld-limite"
                value={form.limite}
                onChange={(e) => set('limite', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ld-conclusao" className="text-xs font-semibold text-stone-700">
                Conclusão
              </Label>
              <Select
                value={form.conclusao}
                onValueChange={(v) => set('conclusao', v as 'Conforme' | 'Não conforme')}
              >
                <SelectTrigger id="ld-conclusao" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Conforme" className="text-xs">
                    Conforme
                  </SelectItem>
                  <SelectItem value="Não conforme" className="text-xs">
                    Não conforme
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.conclusao === 'Não conforme' && (
              <div className="space-y-1">
                <Label htmlFor="ld-classe" className="text-xs font-semibold text-stone-700">
                  Classificação do desvio
                </Label>
                <Select
                  value={form.classificacao_desvio || undefined}
                  onValueChange={(v) => set('classificacao_desvio', v)}
                >
                  <SelectTrigger id="ld-classe" className="h-9 text-xs">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {['Crítico', 'Maior', 'Menor'].map((c) => (
                      <SelectItem key={c} value={c} className="text-xs">
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {form.conclusao === 'Não conforme' && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 space-y-2">
              <p className="text-[11px] font-bold text-red-800 uppercase tracking-wide flex items-center gap-1">
                <TriangleAlert className="h-3.5 w-3.5" /> Ações do desvio
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  aria-label="Ação sobre o produto"
                  value={form.acao_produto}
                  onChange={(e) => set('acao_produto', e.target.value)}
                  placeholder="Ação sobre o produto (segregação...)"
                  className="h-8 text-xs"
                />
                <Input
                  aria-label="Ação sobre o processo"
                  value={form.acao_processo}
                  onChange={(e) => set('acao_processo', e.target.value)}
                  placeholder="Ação sobre o processo"
                  className="h-8 text-xs"
                />
                <Input
                  aria-label="Medida preventiva"
                  value={form.medida_preventiva}
                  onChange={(e) => set('medida_preventiva', e.target.value)}
                  placeholder="Medida preventiva"
                  className="h-8 text-xs"
                />
                <Input
                  aria-label="Prazo"
                  value={form.prazo}
                  onChange={(e) => set('prazo', e.target.value)}
                  placeholder="Prazo"
                  className="h-8 text-xs"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ld-resp" className="text-xs font-semibold text-stone-700">
                Responsável pela avaliação
              </Label>
              <Input
                id="ld-resp"
                value={form.responsavel_avaliacao}
                onChange={(e) => set('responsavel_avaliacao', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ld-data" className="text-xs font-semibold text-stone-700">
                Data da avaliação
              </Label>
              <Input
                id="ld-data"
                type="date"
                value={form.data_avaliacao}
                onChange={(e) => set('data_avaliacao', e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="ld-rt" className="text-xs font-semibold text-stone-700">
              Aprovação RT/RE
            </Label>
            <Input
              id="ld-rt"
              value={form.aprovacao_rt}
              onChange={(e) => set('aprovacao_rt', e.target.value)}
              placeholder="Nome do RT/RE que aprova a avaliação"
              className="h-9 text-xs"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs">
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={salvando}
            onClick={salvar}
            className={cn(
              'text-xs gap-1.5',
              form.conclusao === 'Não conforme'
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-[#2D6A4F] hover:bg-[#1B4332] text-white',
            )}
          >
            {salvando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Registrar avaliação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ Abas informativas (matriz, grade, texto) ============

function TabelaSimples({ colunas, linhas }: { colunas: string[]; linhas: any[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#E2DCCF]">
      <table className="w-full text-[11px]">
        <thead>
          <tr className="bg-[#2D6A4F] text-white">
            {colunas.map((c) => (
              <th key={c} className="p-2 text-left font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha, i) => (
            <tr key={i} className={i % 2 ? 'bg-white' : 'bg-[#FAF7EF]'}>
              {linha.map((cel: any, j: number) => (
                <td key={j} className="p-2 align-top text-stone-700 border-t border-[#E2DCCF]">
                  {String(cel)}
                </td>
              ))}
            </tr>
          ))}
          {linhas.length === 0 && (
            <tr>
              <td colSpan={colunas.length} className="p-3 text-center text-stone-500">
                Sem registros.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

function AbaMatriz({ matriz, grade, sequenciamentos, limpezas, secoes }: any) {
  return (
    <div className="space-y-4">
      <Card className="border-[#E2DCCF] shadow-xs">
        <CardHeader className="pb-1">
          <CardTitle className="text-sm font-bold text-[#1B4332] flex items-center gap-1.5">
            <Activity className="h-4 w-4 text-[#D9A404]" /> Matriz de risco (Anexo II)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TabelaSimples
            colunas={['Etapa', 'Perigo identificado']}
            linhas={matriz.map((m: any) => [m.etapa, m.perigo])}
          />
        </CardContent>
      </Card>
      <Card className="border-[#E2DCCF] shadow-xs">
        <CardHeader className="pb-1">
          <CardTitle className="text-sm font-bold text-[#1B4332] flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#D9A404]" /> Grade de sensibilidade
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TabelaSimples
            colunas={['Perigo', 'Espécie sensível', 'Critério', 'Ação']}
            linhas={grade.map((g: any) => [g.perigo, g.especie_sensivel, g.criterio, g.acao])}
          />
        </CardContent>
      </Card>
      {sequenciamentos.length > 0 && (
        <Card className="border-[#E2DCCF] shadow-xs">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-bold text-[#1B4332]">
              Sequenciamentos registrados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TabelaSimples
              colunas={['Data', 'Descrição']}
              linhas={sequenciamentos.map((s: any) => [s.data || s.created, s.descricao || ''])}
            />
          </CardContent>
        </Card>
      )}
      {limpezas.length > 0 && (
        <Card className="border-[#E2DCCF] shadow-xs">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-bold text-[#1B4332]">Limpezas de linha</CardTitle>
          </CardHeader>
          <CardContent>
            <TabelaSimples
              colunas={['Data', 'Descrição']}
              linhas={limpezas.map((l: any) => [l.data || l.created, l.descricao || ''])}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function AbaGrade({ grade, sequenciamentos, limpezas }: any) {
  return (
    <div className="space-y-4">
      <Card className="border-[#E2DCCF] shadow-xs">
        <CardHeader className="pb-1">
          <CardTitle className="text-sm font-bold text-[#1B4332] flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#D9A404]" /> Grade de sensibilidade e
            sequenciamento (Anexo III)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TabelaSimples
            colunas={[
              'Aditivo / perigo',
              'Espécie sensível',
              'Motivo',
              'Critério',
              'Ação',
              'Base legal',
            ]}
            linhas={grade.map((g: any) => [
              g.perigo,
              g.especie_sensivel,
              g.motivo,
              g.criterio,
              g.acao,
              g.base_legal,
            ])}
          />
        </CardContent>
      </Card>
      {sequenciamentos.length > 0 && (
        <Card className="border-[#E2DCCF] shadow-xs">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-bold text-[#1B4332]">
              Sequenciamentos de produção
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TabelaSimples
              colunas={['Data', 'Descrição']}
              linhas={sequenciamentos.map((s: any) => [s.data || s.created, s.descricao || ''])}
            />
          </CardContent>
        </Card>
      )}
      {limpezas.length > 0 && (
        <Card className="border-[#E2DCCF] shadow-xs">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-bold text-[#1B4332]">Limpezas de linha</CardTitle>
          </CardHeader>
          <CardContent>
            <TabelaSimples
              colunas={['Data', 'Descrição']}
              linhas={limpezas.map((l: any) => [l.data || l.created, l.descricao || ''])}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function AbaTexto({ secoes }: { secoes: any[] }) {
  return (
    <div className="space-y-3">
      {secoes.length === 0 && (
        <Card className="border-[#E2DCCF] border-dashed">
          <CardContent className="p-8 text-center text-sm text-stone-500">
            <FileText className="h-8 w-8 mx-auto text-[#D9A404] mb-2" />
            O texto do plano é semeado na primeira abertura do módulo pela organização.
          </CardContent>
        </Card>
      )}
      {secoes.map((s: any) => (
        <Card key={s.id} className="border-[#E2DCCF] shadow-xs">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-bold text-[#2D6A4F]">{s.titulo}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-stone-700 whitespace-pre-wrap leading-relaxed">
              {s.conteudo}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
