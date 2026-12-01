const origen = db.getSiblingDB("contentflow");
const destino = db.getSiblingDB("contentflow_analitica");
  // T2, T5 y T6
// Cumplimiento de metas de campanas

origen.campanas.aggregate([
    {
        $lookup: {
            from: "reacciones_limpias",
            localField: "publicaciones_asociadas",
            foreignField: "publicacion_id",
            as: "reacs"
        }
    },
    {
        $lookup: {
            from: "comentarios",
            localField: "publicaciones_asociadas",
            foreignField: "publicacion_id",
            as: "coms"
        }
    },
    {
        $set: {
            reacciones_logradas: { $size: "$reacs" },
            comentarios_logrados: {
                $size: {
                    $filter: {
                        input: "$coms",
                        as: "c",
                        cond: {
                            $ne: [
                                {
                                    $trim: {
                                        input: {
                                            $ifNull: ["$$c.comentario", ""]
                                        }
                                    }
                                },
                                ""
                            ]
                        }
                    }
                }
            },
            meta_reacciones: "$metricas_objetivo.reacciones",
            meta_comentarios: "$metricas_objetivo.comentarios"
        }
    },
    {
        $set: {
            cumplimiento_reacciones: {
                $cond: [
                    { $gt: ["$meta_reacciones", 0] },
                    {
                        $round: [
                            {
                                $multiply: [
                                    {
                                        $divide: [
                                            "$reacciones_logradas",
                                            "$meta_reacciones"
                                        ]
                                    },
                                    100
                                ]
                            },
                            1
                        ]
                    },
                    null
                ]
            },
            cumplimiento_comentarios: {
                $cond: [
                    { $gt: ["$meta_comentarios", 0] },
                    {
                        $round: [
                            {
                                $multiply: [
                                    {
                                        $divide: [
                                            "$comentarios_logrados",
                                            "$meta_comentarios"
                                        ]
                                    },
                                    100
                                ]
                            },
                            1
                        ]
                    },
                    null
                ]
            }
        }
    },
    {
        $set: {
            estado: {
                $switch: {
                    branches: [
                        {
                            case: {
                                $and: [
                                    { $gte: ["$cumplimiento_reacciones", 100] },
                                    { $gte: ["$cumplimiento_comentarios", 100] }
                                ]
                            },
                            then: "Cumplida"
                        },
                        {
                            case: {
                                $or: [
                                    { $gte: ["$cumplimiento_reacciones", 100] },
                                    { $gte: ["$cumplimiento_comentarios", 100] }
                                ]
                            },
                            then: "Parcial"
                        }
                    ],
                    default: "No cumplida"
                }
            }
        }
    },
    {
        $project: {
            _id: 1,
            nombre: 1,
            reacciones_logradas: 1,
            comentarios_logrados: 1,
            meta_reacciones: 1,
            meta_comentarios: 1,
            cumplimiento_reacciones: 1,
            cumplimiento_comentarios: 1,
            estado: 1
        }
    },
    {
        $out: {
            db: "contentflow_analitica",
            coll: "cumplimiento_campanas"
        }
    }
]).toArray();

print("Cumplimiento de campanas: " +
    destino.cumplimiento_campanas.countDocuments({}));

print("Actualizacion finalizada correctamente.");